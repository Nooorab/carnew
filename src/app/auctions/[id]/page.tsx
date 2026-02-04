'use client';

import React, { useState, useEffect, use, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { formatPrice, formatCountdown, getBidIncrement } from '@/lib/utils';
import { getMileageInterval, getTireCondition, INSPECTION_CATEGORIES } from '@/data/inspection-checklist';
import { useAuth } from '@/lib/auth-context';
import {
    ArrowLeft,
    Heart,
    Share2,
    MapPin,
    Calendar,
    Gauge,
    Fuel,
    Settings2,
    ChevronDown,
    ChevronUp,
    Check,
    AlertTriangle,
    X,
    Clock,
    Users,
    Shield,
    Car,
    Zap,
    Info,
    Loader2,
    AlertCircle,
} from 'lucide-react';
import { TransportCalculator } from '@/components/auction/TransportCalculator';
import { MarketComparison } from '@/components/auction/MarketComparison';
import { WarrantyInfo, ReclamationInfo } from '@/components/auction/InsuranceWarranty';

// Types matching API response
interface InspectionData {
    overallScore: number;
    inspectedAt: string;
    certified: boolean;
    certifiedPlus: boolean;
    categories: {
        engine_gearbox: { status: string; score: number; notes: string };
        brakes: { status: string; score: number; notes: string };
        tech_equipment: { status: string; score: number; notes: string };
        body: { status: string; score: number; notes: string };
        interior: { status: string; score: number; notes: string };
    };
    tires: { position: string; depth: number; brand?: string; size?: string }[];
    remarks: { id: string; category: string; description: string; severity: string; photoUrl: string | null }[];
}

interface Auction {
    id: string;
    currentBid: number;
    startingPrice: number;
    reservePrice: number;
    reserveMet: boolean;
    bidCount: number;
    endTime: string;
    location: string;
    status: string;
    mediationFee: number;
    certified?: boolean;
    certifiedPlus?: boolean;
    inspection?: InspectionData;
    vehicle: {
        id: string;
        make: string;
        model: string;
        year: number;
        mileage: number;
        vin: string;
        fuelType: string;
        transmission: string;
        power: string;
        engineSize?: string;
        color: string;
        interiorColor?: string;
        doors: number;
        seats: number;
        driveType: string;
        bodyType: string;
        regNumber?: string;
        images: string[];
        equipment: string[];
        serviceHistory: { date: string; mileage: number; description: string }[];
        seller?: { id: string; name: string };
        inspection?: {
            overallScore: number;
            inspectedAt: string;
            certified: boolean;
            certifiedPlus: boolean;
            engineGearbox: { status: string; score: number; notes: string };
            brakes: { status: string; score: number; notes: string };
            techEquipment: { status: string; score: number; notes: string };
            body: { status: string; score: number; notes: string };
            interior: { status: string; score: number; notes: string };
            tires: { position: string; depth: number; brand?: string; size?: string }[];
            remarks: { category: string; description: string; severity: string }[];
        };
    };
    bids: { id: string; amount: number; createdAt: string; isAutoBid: boolean }[];
}

type TabType = 'buy' | 'test' | 'info';

export default function AuctionDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { language, direction } = useLanguage();
    const { user, isAuthenticated } = useAuth();
    const router = useRouter();

    // Data states
    const [auction, setAuction] = useState<Auction | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    // UI states
    const [activeTab, setActiveTab] = useState<TabType>('buy');
    const [bidAmount, setBidAmount] = useState('');
    const [isMaxBid, setIsMaxBid] = useState(false);
    const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isUrgent: false });
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
    const [selectedImage, setSelectedImage] = useState(0);
    const [showBidHistory, setShowBidHistory] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isBidding, setIsBidding] = useState(false);
    const [bidError, setBidError] = useState('');
    const [bidSuccess, setBidSuccess] = useState(false);

    // Fetch auction data
    const fetchAuction = useCallback(async () => {
        try {
            const response = await fetch(`/api/auctions/${id}`);
            const data = await response.json();

            if (data.success) {
                const apiAuction = data.auction;
                // Map vehicle.inspection to auction.inspection format
                const mappedInspection = apiAuction.vehicle?.inspection ? {
                    overallScore: apiAuction.vehicle.inspection.overallScore,
                    inspectedAt: apiAuction.vehicle.inspection.inspectedAt,
                    certified: apiAuction.vehicle.inspection.certified || false,
                    certifiedPlus: apiAuction.vehicle.inspection.certifiedPlus || false,
                    categories: {
                        engine_gearbox: apiAuction.vehicle.inspection.engineGearbox || { status: 'pass', score: 0, notes: '' },
                        brakes: apiAuction.vehicle.inspection.brakes || { status: 'pass', score: 0, notes: '' },
                        tech_equipment: apiAuction.vehicle.inspection.techEquipment || { status: 'pass', score: 0, notes: '' },
                        body: apiAuction.vehicle.inspection.body || { status: 'pass', score: 0, notes: '' },
                        interior: apiAuction.vehicle.inspection.interior || { status: 'pass', score: 0, notes: '' },
                    },
                    tires: apiAuction.vehicle.inspection.tires || [],
                    remarks: (apiAuction.vehicle.inspection.remarks || []).map((r: { category: string; description: string; severity: string }, i: number) => ({
                        id: `r${i}`, ...r, photoUrl: null
                    })),
                } : undefined;

                setAuction({
                    ...apiAuction,
                    certified: mappedInspection?.certified || apiAuction.certified,
                    certifiedPlus: mappedInspection?.certifiedPlus || apiAuction.certifiedPlus,
                    inspection: mappedInspection,
                });
                setCountdown(formatCountdown(apiAuction.endTime));
            } else {
                setError(data.error || 'Failed to load auction');
            }
        } catch {
            setError('Failed to load auction');
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchAuction();
    }, [fetchAuction]);

    // Update countdown every second
    useEffect(() => {
        if (!auction) return;
        const timer = setInterval(() => {
            setCountdown(formatCountdown(auction.endTime));
        }, 1000);
        return () => clearInterval(timer);
    }, [auction]);

    // Place bid handler
    const handlePlaceBid = async () => {
        if (!isAuthenticated) {
            router.push(`/auth/login?redirect=/auctions/${id}`);
            return;
        }

        if (!auction || !bidAmount) return;

        const amount = parseInt(bidAmount);
        const minBid = auction.currentBid + getBidIncrement(auction.currentBid);

        if (amount < minBid) {
            setBidError(language === 'ar'
                ? `الحد الأدنى للمزايدة هو ${formatPrice(minBid, language)}`
                : `Minimum bid is ${formatPrice(minBid, language)}`
            );
            return;
        }

        setIsBidding(true);
        setBidError('');
        setBidSuccess(false);

        try {
            const response = await fetch('/api/bids', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    auctionId: auction.id,
                    amount,
                    isMaxBid,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setBidSuccess(true);
                setBidAmount('');
                // Refresh auction data to get updated bid
                fetchAuction();
                setTimeout(() => setBidSuccess(false), 3000);
            } else {
                setBidError(data.error || 'Bid failed');
            }
        } catch {
            setBidError(language === 'ar' ? 'خطأ في الشبكة' : 'Network error');
        } finally {
            setIsBidding(false);
        }
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-amber-500 mx-auto mb-4" />
                    <p className="text-neutral-400">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error || !auction) {
        return (
            <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
                <div className="text-center max-w-md mx-auto px-4">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h1 className="text-xl font-semibold text-white mb-2">
                        {language === 'ar' ? 'حدث خطأ' : 'Error'}
                    </h1>
                    <p className="text-neutral-400 mb-6">{error || 'Auction not found'}</p>
                    <Link href="/auctions" className="px-6 py-2.5 bg-amber-500 text-white rounded-lg font-medium">
                        {language === 'ar' ? 'عودة للمزادات' : 'Back to Auctions'}
                    </Link>
                </div>
            </div>
        );
    }

    const vehicle = auction.vehicle;
    const mileageInterval = getMileageInterval(vehicle.mileage / 10);
    const minBid = auction.currentBid + getBidIncrement(auction.currentBid);

    // Map inspection to expected structure
    const inspection = vehicle.inspection ? {
        overallScore: vehicle.inspection.overallScore,
        inspectedAt: vehicle.inspection.inspectedAt,
        categories: {
            engine_gearbox: vehicle.inspection.engineGearbox,
            brakes: vehicle.inspection.brakes,
            tech_equipment: vehicle.inspection.techEquipment,
            body: vehicle.inspection.body,
            interior: vehicle.inspection.interior,
        },
        tires: vehicle.inspection.tires,
        remarks: vehicle.inspection.remarks.map((r, i) => ({ id: `r${i}`, ...r, photoUrl: null })),
    } : null;

    const toggleCategory = (categoryId: string) => {
        setExpandedCategories((prev) => {
            const next = new Set(prev);
            if (next.has(categoryId)) {
                next.delete(categoryId);
            } else {
                next.add(categoryId);
            }
            return next;
        });
    };

    const getCategoryStatus = (status: string) => {
        switch (status) {
            case 'pass':
                return { icon: Check, color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: language === 'ar' ? 'جيد' : 'Good' };
            case 'warning':
                return { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10', label: language === 'ar' ? 'ملاحظات' : 'Notes' };
            case 'fail':
                return { icon: X, color: 'text-red-500', bg: 'bg-red-500/10', label: language === 'ar' ? 'مشاكل' : 'Issues' };
            default:
                return { icon: Info, color: 'text-neutral-500', bg: 'bg-neutral-500/10', label: '-' };
        }
    };

    const getTireColor = (depth: number) => {
        const condition = getTireCondition(depth);
        switch (condition) {
            case 'good':
                return 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400';
            case 'warning':
                return 'bg-amber-500/20 border-amber-500/30 text-amber-400';
            case 'replace':
                return 'bg-red-500/20 border-red-500/30 text-red-400';
        }
    };

    return (
        <div className="min-h-screen bg-neutral-950">
            {/* Sticky header */}
            <div className="sticky top-0 z-40 bg-neutral-900/95 backdrop-blur-xl border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between h-14">
                        <div className="flex items-center gap-4">
                            <Link
                                href="/auctions"
                                className="p-2 rounded-lg text-neutral-400 hover:text-white transition-colors"
                            >
                                <ArrowLeft className={`w-5 h-5 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                            </Link>
                            <h1 className="font-semibold text-white hidden sm:block">
                                {vehicle.make} {vehicle.model} {vehicle.year}
                            </h1>
                        </div>

                        {/* Tab navigation */}
                        <div className="flex items-center gap-1 bg-neutral-800/50 rounded-lg p-1">
                            {(['buy', 'test', 'info'] as const).map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === tab
                                        ? 'bg-amber-500 text-white'
                                        : 'text-neutral-400 hover:text-white'
                                        }`}
                                >
                                    {tab === 'buy'
                                        ? language === 'ar' ? 'شراء' : 'Buy'
                                        : tab === 'test'
                                            ? language === 'ar' ? 'الفحص' : 'Test'
                                            : language === 'ar' ? 'معلومات' : 'Info'}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setIsFavorite(!isFavorite)}
                                className={`p-2 rounded-lg transition-colors ${isFavorite ? 'text-red-500' : 'text-neutral-400 hover:text-white'
                                    }`}
                            >
                                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                            </button>
                            <button className="p-2 rounded-lg text-neutral-400 hover:text-white transition-colors">
                                <Share2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Image gallery */}
                        <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                            <div className="relative aspect-video bg-neutral-800">
                                {auction.certified && (
                                    <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/90 backdrop-blur-sm rounded-full">
                                        <Shield className="w-4 h-4 text-white" />
                                        <span className="text-sm font-medium text-white">
                                            {auction.certifiedPlus ? 'Certified Plus' : 'Certified'}
                                        </span>
                                    </div>
                                )}
                                <Image
                                    src={vehicle.images[selectedImage]}
                                    alt={`${vehicle.make} ${vehicle.model}`}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <div className="p-4 flex gap-2 overflow-x-auto">
                                {vehicle.images.map((img, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImage(index)}
                                        className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === index ? 'border-amber-500' : 'border-transparent'
                                            }`}
                                    >
                                        <Image src={img} alt="" width={80} height={56} className="object-cover w-full h-full" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Vehicle title and quick specs */}
                        <div>
                            <h1 className="text-2xl lg:text-3xl font-bold text-white">
                                {vehicle.make} {vehicle.model} {vehicle.year}
                            </h1>
                            <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-neutral-400">
                                <span className="flex items-center gap-1.5">
                                    <Gauge className="w-4 h-4" />
                                    {vehicle.mileage.toLocaleString()} km
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Fuel className="w-4 h-4" />
                                    {vehicle.fuelType}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Settings2 className="w-4 h-4" />
                                    {vehicle.transmission}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Zap className="w-4 h-4" />
                                    {vehicle.power}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4" />
                                    {auction.location}
                                </span>
                            </div>
                        </div>

                        {/* Tab content */}
                        {activeTab === 'test' && auction.inspection && (
                            <TestSection
                                auction={auction as Auction & { inspection: InspectionData }}
                                mileageInterval={mileageInterval}
                                expandedCategories={expandedCategories}
                                toggleCategory={toggleCategory}
                                getCategoryStatus={getCategoryStatus}
                                getTireColor={getTireColor}
                                language={language}
                            />
                        )}
                        {activeTab === 'test' && !auction.inspection && (
                            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-8 text-center">
                                <p className="text-neutral-400">
                                    {language === 'ar' ? 'لم يتم إجراء الفحص بعد' : 'Inspection not yet completed'}
                                </p>
                            </div>
                        )}

                        {activeTab === 'info' && (
                            <InfoSection vehicle={vehicle} language={language} />
                        )}

                        {activeTab === 'buy' && (
                            <BuySection
                                auction={auction}
                                countdown={countdown}
                                bidAmount={bidAmount}
                                setBidAmount={setBidAmount}
                                isMaxBid={isMaxBid}
                                setIsMaxBid={setIsMaxBid}
                                minBid={minBid}
                                showBidHistory={showBidHistory}
                                setShowBidHistory={setShowBidHistory}
                                language={language}
                                onPlaceBid={handlePlaceBid}
                                isBidding={isBidding}
                                bidError={bidError}
                                bidSuccess={bidSuccess}
                            />
                        )}
                    </div>

                    {/* Sidebar - Always visible bidding widget */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 space-y-4">
                            <BiddingWidget
                                auction={auction}
                                countdown={countdown}
                                bidAmount={bidAmount}
                                setBidAmount={setBidAmount}
                                isMaxBid={isMaxBid}
                                setIsMaxBid={setIsMaxBid}
                                minBid={minBid}
                                language={language}
                                onPlaceBid={handlePlaceBid}
                                isBidding={isBidding}
                                bidError={bidError}
                                bidSuccess={bidSuccess}
                            />

                            {/* Market comparison */}
                            <MarketComparison
                                currentBid={auction.currentBid}
                                marketPrice={Math.round(auction.currentBid * 1.2)}
                                certified={auction.certified}
                                certifiedPlus={auction.certifiedPlus}
                                isEcoCar={vehicle.fuelType === 'Hybrid' || vehicle.fuelType === 'Electric'}
                            />

                            {/* Transport calculator */}
                            <TransportCalculator vehicleLocation={auction.location} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Test Section Component
function TestSection({
    auction,
    mileageInterval,
    expandedCategories,
    toggleCategory,
    getCategoryStatus,
    getTireColor,
    language,
}: {
    auction: Auction & { inspection: InspectionData };
    mileageInterval: ReturnType<typeof getMileageInterval>;
    expandedCategories: Set<string>;
    toggleCategory: (id: string) => void;
    getCategoryStatus: (status: string) => { icon: React.ElementType; color: string; bg: string; label: string };
    getTireColor: (depth: number) => string;
    language: string;
}) {
    return (
        <div className="space-y-6">
            {/* Overall score */}
            <div className="bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-500/30 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-amber-400">
                            {language === 'ar' ? 'فحص 170 نقطة' : '170-Point Test'}
                        </h3>
                        <p className="text-neutral-300 text-sm mt-1">
                            {language === 'ar' ? 'تم الفحص في' : 'Inspected on'} {auction.inspection.inspectedAt}
                        </p>
                    </div>
                    <div className="relative w-20 h-20">
                        <svg className="w-20 h-20 -rotate-90">
                            <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="6" fill="none" className="text-neutral-800" />
                            <circle
                                cx="40"
                                cy="40"
                                r="34"
                                stroke="currentColor"
                                strokeWidth="6"
                                fill="none"
                                strokeDasharray={`${auction.inspection.overallScore * 2.14} 214`}
                                className="text-amber-500"
                            />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-white">
                            {auction.inspection.overallScore}
                        </span>
                    </div>
                </div>
            </div>

            {/* Mileage interval info */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                    <p className="text-blue-400 font-medium">
                        {language === 'ar' ? 'فترة الأميال' : 'Mileage Interval'}: {mileageInterval.labelEn}
                    </p>
                    <p className="text-blue-300/80 text-sm mt-1">
                        {language === 'ar' ? mileageInterval.normalWearAr : mileageInterval.normalWearEn}
                    </p>
                </div>
            </div>

            {/* Category results */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-white/5">
                    <h3 className="font-semibold text-white">{language === 'ar' ? 'نتائج الفحص' : 'Test Results'}</h3>
                </div>
                <div className="divide-y divide-white/5">
                    {INSPECTION_CATEGORIES.map((category) => {
                        const result = auction.inspection.categories[category.id as keyof typeof auction.inspection.categories];
                        if (!result) return null;
                        const status = getCategoryStatus(result.status);
                        const Icon = status.icon;
                        const isExpanded = expandedCategories.has(category.id);

                        return (
                            <div key={category.id}>
                                <button
                                    onClick={() => toggleCategory(category.id)}
                                    className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl ${status.bg} flex items-center justify-center`}>
                                            <Icon className={`w-5 h-5 ${status.color}`} />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-medium text-white">
                                                {language === 'ar' ? category.nameAr : category.nameEn}
                                            </p>
                                            <p className="text-sm text-neutral-400">{status.label}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-lg font-semibold text-white">{result.score}%</span>
                                        {isExpanded ? (
                                            <ChevronUp className="w-5 h-5 text-neutral-500" />
                                        ) : (
                                            <ChevronDown className="w-5 h-5 text-neutral-500" />
                                        )}
                                    </div>
                                </button>
                                {isExpanded && (
                                    <div className="px-4 pb-4">
                                        <p className="text-sm text-neutral-400 bg-neutral-800/50 rounded-lg p-3">
                                            {result.notes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Tire visualization */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-white mb-6">{language === 'ar' ? 'حالة الإطارات' : 'Tire Condition'}</h3>
                <div className="relative max-w-xs mx-auto">
                    <div className="aspect-[2/3] bg-neutral-800/50 rounded-3xl border-2 border-neutral-700 relative">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Car className="w-20 h-20 text-neutral-600" />
                        </div>
                        <div className="absolute top-4 left-1/2 -translate-x-1/2 text-neutral-500 text-xs">
                            {language === 'ar' ? 'أمام' : 'FRONT'}
                        </div>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-neutral-500 text-xs">
                            {language === 'ar' ? 'خلف' : 'REAR'}
                        </div>
                        {auction.inspection.tires.map((tire) => {
                            const positionClass =
                                tire.position === 'front_left'
                                    ? 'absolute -left-3 top-12'
                                    : tire.position === 'front_right'
                                        ? 'absolute -right-3 top-12'
                                        : tire.position === 'rear_left'
                                            ? 'absolute -left-3 bottom-12'
                                            : 'absolute -right-3 bottom-12';
                            return (
                                <div key={tire.position} className={positionClass}>
                                    <div className={`px-3 py-2 rounded-lg border ${getTireColor(tire.depth)}`}>
                                        <p className="text-lg font-bold">{tire.depth}mm</p>
                                        <p className="text-xs opacity-70">{tire.brand}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
                <div className="flex justify-center gap-4 mt-6 text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500/30 border border-emerald-500/50" />
                        <span className="text-neutral-400">4+ mm</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-amber-500/30 border border-amber-500/50" />
                        <span className="text-neutral-400">3 mm</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/30 border border-red-500/50" />
                        <span className="text-neutral-400">&lt;3 mm</span>
                    </div>
                </div>
            </div>

            {/* Remarks */}
            {auction.inspection.remarks.length > 0 && (
                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-6">
                    <h3 className="font-semibold text-white mb-4">{language === 'ar' ? 'الملاحظات' : 'Remarks'}</h3>
                    <div className="space-y-3">
                        {auction.inspection.remarks.map((remark) => (
                            <div key={remark.id} className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-neutral-200">{remark.description}</p>
                                    <p className="text-xs text-neutral-500 mt-1 capitalize">{remark.category} • {remark.severity}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// Info Section Component
function InfoSection({ vehicle, language }: { vehicle: Auction['vehicle']; language: string }) {
    return (
        <div className="space-y-6">
            {/* Equipment */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-white mb-4">{language === 'ar' ? 'المعدات' : 'Equipment'}</h3>
                <div className="grid grid-cols-2 gap-2">
                    {vehicle.equipment.map((item, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm text-neutral-300">
                            <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            {item}
                        </div>
                    ))}
                </div>
            </div>

            {/* Technical specs */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-white mb-4">{language === 'ar' ? 'المواصفات' : 'Specifications'}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    {[
                        { label: language === 'ar' ? 'رقم الهيكل' : 'VIN', value: vehicle.vin },
                        { label: language === 'ar' ? 'السنة' : 'Year', value: vehicle.year },
                        { label: language === 'ar' ? 'المسافة' : 'Mileage', value: `${vehicle.mileage.toLocaleString()} km` },
                        { label: language === 'ar' ? 'الوقود' : 'Fuel', value: vehicle.fuelType },
                        { label: language === 'ar' ? 'ناقل الحركة' : 'Transmission', value: vehicle.transmission },
                        { label: language === 'ar' ? 'القوة' : 'Power', value: vehicle.power },
                        { label: language === 'ar' ? 'المحرك' : 'Engine', value: vehicle.engineSize },
                        { label: language === 'ar' ? 'الدفع' : 'Drive', value: vehicle.driveType },
                        { label: language === 'ar' ? 'الأبواب' : 'Doors', value: vehicle.doors },
                        { label: language === 'ar' ? 'المقاعد' : 'Seats', value: vehicle.seats },
                        { label: language === 'ar' ? 'اللون' : 'Color', value: vehicle.color },
                        { label: language === 'ar' ? 'الداخلية' : 'Interior', value: vehicle.interiorColor },
                    ].map((spec, index) => (
                        <div key={index} className="flex justify-between py-2 border-b border-white/5">
                            <span className="text-neutral-500">{spec.label}</span>
                            <span className="text-neutral-200 font-medium">{spec.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Service history */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-6">
                <h3 className="font-semibold text-white mb-4">{language === 'ar' ? 'سجل الخدمة' : 'Service History'}</h3>
                <div className="space-y-3">
                    {vehicle.serviceHistory.map((service, index) => (
                        <div key={index} className="flex items-center gap-4 p-3 bg-neutral-800/50 rounded-lg">
                            <Calendar className="w-5 h-5 text-neutral-500" />
                            <div className="flex-1">
                                <p className="text-neutral-200">{service.description}</p>
                                <p className="text-xs text-neutral-500">
                                    {service.date} • {service.mileage.toLocaleString()} km
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// Buy Section Component (mobile view)
function BuySection({
    auction,
    countdown,
    bidAmount,
    setBidAmount,
    isMaxBid,
    setIsMaxBid,
    minBid,
    showBidHistory,
    setShowBidHistory,
    language,
    onPlaceBid,
    isBidding,
    bidError,
    bidSuccess,
}: {
    auction: Auction;
    countdown: ReturnType<typeof formatCountdown>;
    bidAmount: string;
    setBidAmount: (v: string) => void;
    isMaxBid: boolean;
    setIsMaxBid: (v: boolean) => void;
    minBid: number;
    showBidHistory: boolean;
    setShowBidHistory: (v: boolean) => void;
    language: string;
    onPlaceBid: () => void;
    isBidding: boolean;
    bidError: string;
    bidSuccess: boolean;
}) {
    // Mock market price (typically 15-25% higher than auction price)
    const marketPrice = Math.round(auction.currentBid * 1.2);
    const vehicleAge = new Date().getFullYear() - auction.vehicle.year;
    const isEcoCar = auction.vehicle.fuelType === 'Hybrid' || auction.vehicle.fuelType === 'Electric';

    return (
        <div className="lg:hidden space-y-6">
            <BiddingWidget
                auction={auction}
                countdown={countdown}
                bidAmount={bidAmount}
                setBidAmount={setBidAmount}
                isMaxBid={isMaxBid}
                setIsMaxBid={setIsMaxBid}
                minBid={minBid}
                language={language}
                onPlaceBid={onPlaceBid}
                isBidding={isBidding}
                bidError={bidError}
                bidSuccess={bidSuccess}
            />

            {/* Market comparison */}
            <MarketComparison
                currentBid={auction.currentBid}
                marketPrice={marketPrice}
                certified={auction.certified}
                certifiedPlus={auction.certifiedPlus}
                isEcoCar={isEcoCar}
            />

            {/* Transport calculator */}
            <TransportCalculator vehicleLocation={auction.location} />

            {/* Warranty info */}
            <WarrantyInfo />

            {/* Consumer protection */}
            <ReclamationInfo />

            {/* Bid history */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                <button
                    onClick={() => setShowBidHistory(!showBidHistory)}
                    className="w-full flex items-center justify-between p-4"
                >
                    <span className="font-semibold text-white">
                        {language === 'ar' ? 'سجل المزايدات' : 'Bid History'} ({auction.bidCount})
                    </span>
                    {showBidHistory ? <ChevronUp className="w-5 h-5 text-neutral-500" /> : <ChevronDown className="w-5 h-5 text-neutral-500" />}
                </button>
                {showBidHistory && (
                    <div className="border-t border-white/5 divide-y divide-white/5">
                        {auction.bids.map((bid) => (
                            <div key={bid.id} className="flex items-center justify-between p-4">
                                <div>
                                    <p className="font-medium text-white">{formatPrice(bid.amount, language as 'ar' | 'en')}</p>
                                    <p className="text-xs text-neutral-500">
                                        {new Date(bid.createdAt).toLocaleTimeString()}
                                        {bid.isAutoBid && ` • ${language === 'ar' ? 'تلقائي' : 'Auto-bid'}`}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// Bidding Widget Component
function BiddingWidget({
    auction,
    countdown,
    bidAmount,
    setBidAmount,
    isMaxBid,
    setIsMaxBid,
    minBid,
    language,
    onPlaceBid,
    isBidding,
    bidError,
    bidSuccess,
}: {
    auction: Auction;
    countdown: ReturnType<typeof formatCountdown>;
    bidAmount: string;
    setBidAmount: (v: string) => void;
    isMaxBid: boolean;
    setIsMaxBid: (v: boolean) => void;
    minBid: number;
    language: string;
    onPlaceBid: () => void;
    isBidding: boolean;
    bidError: string;
    bidSuccess: boolean;
}) {
    return (
        <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-white/5">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-neutral-400 text-sm">
                        {language === 'ar' ? 'أعلى مزايدة' : 'Current Bid'}
                    </span>
                    <span className="flex items-center gap-1.5 text-neutral-400 text-sm">
                        <Users className="w-4 h-4" />
                        {auction.bidCount} {language === 'ar' ? 'مزايدات' : 'bids'}
                    </span>
                </div>
                <p className="text-2xl font-bold text-white">
                    {formatPrice(auction.currentBid, language as 'ar' | 'en')}
                </p>
                <div className="flex items-center gap-2 mt-2">
                    <span
                        className={`text-xs px-2 py-0.5 rounded-full ${auction.reserveMet
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                            }`}
                    >
                        {auction.reserveMet
                            ? language === 'ar' ? 'تم الوصول للحد الأدنى' : 'Reserve met'
                            : language === 'ar' ? 'لم يتم الوصول للحد الأدنى' : 'Reserve not met'}
                    </span>
                </div>
            </div>

            {/* Countdown */}
            <div className={`p-4 border-b border-white/5 ${countdown.isUrgent ? 'bg-red-500/10' : 'bg-neutral-800/50'}`}>
                <div className="flex items-center gap-2 mb-2">
                    <Clock className={`w-4 h-4 ${countdown.isUrgent ? 'text-red-500' : 'text-neutral-400'}`} />
                    <span className={`text-sm ${countdown.isUrgent ? 'text-red-400' : 'text-neutral-400'}`}>
                        {language === 'ar' ? 'ينتهي في' : 'Ends in'}
                    </span>
                </div>
                <div className="flex items-center gap-3">
                    {countdown.days > 0 && (
                        <div className="text-center">
                            <p className="text-xl font-bold text-white">{countdown.days}</p>
                            <p className="text-xs text-neutral-500">{language === 'ar' ? 'أيام' : 'days'}</p>
                        </div>
                    )}
                    <div className="text-center">
                        <p className="text-xl font-bold text-white">{countdown.hours}</p>
                        <p className="text-xs text-neutral-500">{language === 'ar' ? 'ساعات' : 'hrs'}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-xl font-bold text-white">{countdown.minutes}</p>
                        <p className="text-xs text-neutral-500">{language === 'ar' ? 'دقائق' : 'min'}</p>
                    </div>
                    <div className="text-center">
                        <p className={`text-xl font-bold ${countdown.isUrgent ? 'text-red-500' : 'text-white'}`}>
                            {countdown.seconds}
                        </p>
                        <p className="text-xs text-neutral-500">{language === 'ar' ? 'ثواني' : 'sec'}</p>
                    </div>
                </div>
            </div>

            {/* Bid input */}
            <div className="p-4 space-y-4">
                <div>
                    <label className="block text-sm text-neutral-400 mb-1.5">
                        {isMaxBid
                            ? language === 'ar' ? 'الحد الأقصى للمزايدة' : 'Maximum Bid'
                            : language === 'ar' ? 'مزايدتك' : 'Your Bid'}
                    </label>
                    <div className="relative">
                        <input
                            type="number"
                            value={bidAmount}
                            onChange={(e) => setBidAmount(e.target.value)}
                            placeholder={minBid.toLocaleString()}
                            className="w-full px-4 py-3 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50 text-lg"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">
                            {language === 'ar' ? 'ل.س' : 'SYP'}
                        </span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">
                        {language === 'ar' ? 'الحد الأدنى' : 'Minimum'}: {formatPrice(minBid, language as 'ar' | 'en')}
                    </p>
                </div>

                {/* Max bid toggle */}
                <label className="flex items-center gap-3 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={isMaxBid}
                        onChange={(e) => setIsMaxBid(e.target.checked)}
                        className="w-5 h-5 rounded border-neutral-600 text-amber-500 focus:ring-amber-500"
                    />
                    <div>
                        <p className="text-sm text-neutral-300">
                            {language === 'ar' ? 'استخدام المزايدة التلقائية' : 'Use Auto-bid (Max Bid)'}
                        </p>
                        <p className="text-xs text-neutral-500">
                            {language === 'ar'
                                ? 'نزايد عنك تلقائياً حتى هذا المبلغ'
                                : 'We bid automatically up to this amount'}
                        </p>
                    </div>
                </label>

                <button
                    onClick={onPlaceBid}
                    disabled={isBidding}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-amber-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isBidding ? (language === 'ar' ? 'جاري التقديم...' : 'Placing Bid...') : (language === 'ar' ? 'تقديم المزايدة' : 'Place Bid')}
                </button>

                {bidError && (
                    <p className="text-xs text-center text-red-400 mt-2">{bidError}</p>
                )}
                {bidSuccess && (
                    <p className="text-xs text-center text-emerald-400 mt-2">
                        {language === 'ar' ? 'تم تقديم المزايدة بنجاح!' : 'Bid placed successfully!'}
                    </p>
                )}

                <p className="text-xs text-center text-neutral-500">
                    {language === 'ar' ? 'رسوم الوساطة' : 'Mediation fee'}: {formatPrice(auction.mediationFee, language as 'ar' | 'en')}
                </p>
            </div>
        </div>
    );
}
