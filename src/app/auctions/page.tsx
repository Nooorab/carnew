'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    Clock,
    Heart,
    TrendingUp,
    ArrowRight,
    ArrowLeft,
    Loader2,
    Search,
    SlidersHorizontal,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { cn, formatPrice, formatCountdown } from '@/lib/utils';

interface Auction {
    id: string;
    currentBid: number;
    bidCount: number;
    endTime: string;
    reserveMet: boolean;
    status: string;
    vehicle: {
        make: string;
        model: string;
        year: number;
        mileage: number;
        fuelType: string;
        transmission: string;
        images: string[];
    };
}

// Auction Card with Timer
function AuctionCard({ auction }: { auction: Auction }) {
    const { t, language, direction } = useLanguage();
    const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;
    const [countdown, setCountdown] = useState(formatCountdown(auction.endTime));

    useEffect(() => {
        const timer = setInterval(() => {
            setCountdown(formatCountdown(auction.endTime));
        }, 1000);
        return () => clearInterval(timer);
    }, [auction.endTime]);

    const imageUrl = auction.vehicle.images?.[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800';

    return (
        <Link
            href={`/auctions/${auction.id}`}
            className="card overflow-hidden hover-lift block group"
        >
            {/* Image */}
            <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                    src={imageUrl}
                    alt={`${auction.vehicle.make} ${auction.vehicle.model}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Badges */}
                <div className="absolute top-3 start-3 flex flex-col gap-2">
                    <span className={cn(
                        "badge",
                        auction.reserveMet ? "badge-success" : "badge-warning"
                    )}>
                        {auction.reserveMet ? t('vehicles.card.reserveMet') : t('vehicles.card.reserveNotMet')}
                    </span>
                    {countdown.isUrgent && (
                        <span className="badge badge-error animate-pulse-gentle">
                            {t('auction.endingSoon')}
                        </span>
                    )}
                </div>

                {/* Timer Overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent pt-12 pb-4 px-4">
                    <div className="flex items-center justify-between">
                        <div className={cn(
                            "flex items-center gap-2 text-white font-medium auction-timer",
                            countdown.isUrgent && "text-red-400 animate-countdown-urgency"
                        )}>
                            <Clock className="w-5 h-5" />
                            <span className="text-lg">
                                {countdown.days > 0 && `${countdown.days}d `}
                                {countdown.hours.toString().padStart(2, '0')}:
                                {countdown.minutes.toString().padStart(2, '0')}:
                                {countdown.seconds.toString().padStart(2, '0')}
                            </span>
                        </div>
                        <button
                            onClick={(e) => { e.preventDefault(); }}
                            className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-all"
                        >
                            <Heart className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-1 line-clamp-1">
                    {auction.vehicle.year} {auction.vehicle.make} {auction.vehicle.model}
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                    {auction.vehicle.transmission} • {auction.vehicle.mileage.toLocaleString()} km
                </p>

                {/* Bid Info */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div>
                        <div className="text-xs text-gray-500 mb-1">{t('vehicles.card.currentBid')}</div>
                        <div className="text-xl font-bold text-primary-600 bid-amount">
                            {formatPrice(auction.currentBid, language)}
                        </div>
                    </div>
                    <div className="text-end">
                        <div className="flex items-center gap-1 text-sm text-gray-500 mb-1">
                            <TrendingUp className="w-4 h-4" />
                            <span>{auction.bidCount} {t('vehicles.card.bids')}</span>
                        </div>
                        <div className="flex items-center gap-1 text-primary-600 font-medium text-sm group-hover:gap-2 transition-all">
                            {t('vehicles.card.placeBid')}
                            <Arrow className="w-4 h-4" />
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
}

export default function AuctionsPage() {
    const { t, language } = useLanguage();
    const [auctions, setAuctions] = useState<Auction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    // Search and filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [timeFilter, setTimeFilter] = useState<'all' | 'ending_soon'>('all');
    const [filters, setFilters] = useState({
        minPrice: '',
        maxPrice: '',
        minYear: '',
        maxYear: '',
        fuelType: '',
        transmission: '',
    });

    // Fetch auctions from API
    useEffect(() => {
        async function fetchAuctions() {
            try {
                const response = await fetch('/api/auctions?status=active');
                const data = await response.json();

                if (data.success) {
                    setAuctions(data.auctions);
                } else {
                    setError(data.error || 'Failed to load auctions');
                }
            } catch {
                setError('Failed to load auctions');
            } finally {
                setIsLoading(false);
            }
        }

        fetchAuctions();
    }, []);

    // Count active filters
    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (filters.minPrice) count++;
        if (filters.maxPrice) count++;
        if (filters.minYear) count++;
        if (filters.maxYear) count++;
        if (filters.fuelType) count++;
        if (filters.transmission) count++;
        return count;
    }, [filters]);

    // Apply search and filters
    const filteredAuctions = useMemo(() => {
        let result = [...auctions];

        // Text search
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(a =>
                a.vehicle.make.toLowerCase().includes(query) ||
                a.vehicle.model.toLowerCase().includes(query) ||
                `${a.vehicle.year}`.includes(query)
            );
        }

        // Price filter
        if (filters.minPrice) {
            result = result.filter(a => a.currentBid >= parseInt(filters.minPrice));
        }
        if (filters.maxPrice) {
            result = result.filter(a => a.currentBid <= parseInt(filters.maxPrice));
        }

        // Year filter
        if (filters.minYear) {
            result = result.filter(a => a.vehicle.year >= parseInt(filters.minYear));
        }
        if (filters.maxYear) {
            result = result.filter(a => a.vehicle.year <= parseInt(filters.maxYear));
        }

        // Fuel type filter
        if (filters.fuelType) {
            result = result.filter(a => a.vehicle.fuelType === filters.fuelType);
        }

        // Transmission filter
        if (filters.transmission) {
            result = result.filter(a => a.vehicle.transmission === filters.transmission);
        }

        // Time filter - sort by ending time
        if (timeFilter === 'ending_soon') {
            result.sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime());
        }

        return result;
    }, [auctions, searchQuery, filters, timeFilter]);

    const urgentCount = auctions.filter(a => formatCountdown(a.endTime).isUrgent).length;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-800 to-primary-900 text-white">
                <div className="container-app py-12 lg:py-16">
                    <h1 className="text-3xl lg:text-4xl font-bold mb-3">{t('auction.title')}</h1>
                    <p className="text-white/80 text-lg max-w-2xl">{t('auction.subtitle')}</p>

                    {/* Stats */}
                    <div className="flex gap-8 mt-8">
                        <div>
                            <div className="text-3xl font-bold">{auctions.length}</div>
                            <div className="text-white/60 text-sm">{t('hero.stats.activeAuctions')}</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold">{urgentCount}</div>
                            <div className="text-white/60 text-sm">{t('auction.endingSoon')}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container-app py-8">
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                        {error}
                    </div>
                )}

                {/* Search and Filters */}
                <div className="mb-8 space-y-4">
                    {/* Search Bar */}
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder={language === 'ar' ? 'البحث عن ماركة، موديل...' : 'Search make, model...'}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full ps-12 pe-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={cn(
                                "btn flex items-center gap-2",
                                showFilters ? "btn-primary" : "btn-outline"
                            )}
                        >
                            <SlidersHorizontal className="w-4 h-4" />
                            {language === 'ar' ? 'فلترة' : 'Filters'}
                            {activeFilterCount > 0 && (
                                <span className="w-5 h-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Advanced Filters */}
                    {showFilters && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-white border border-gray-200 rounded-xl p-6"
                        >
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {/* Price Range */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        {language === 'ar' ? 'الحد الأدنى للسعر' : 'Min Price'}
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="0"
                                        value={filters.minPrice}
                                        onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        {language === 'ar' ? 'الحد الأقصى للسعر' : 'Max Price'}
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="∞"
                                        value={filters.maxPrice}
                                        onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>

                                {/* Year Range */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        {language === 'ar' ? 'سنة من' : 'Year From'}
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="2015"
                                        value={filters.minYear}
                                        onChange={(e) => setFilters({ ...filters, minYear: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        {language === 'ar' ? 'سنة إلى' : 'Year To'}
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="2024"
                                        value={filters.maxYear}
                                        onChange={(e) => setFilters({ ...filters, maxYear: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>

                                {/* Fuel Type */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        {language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}
                                    </label>
                                    <select
                                        value={filters.fuelType}
                                        onChange={(e) => setFilters({ ...filters, fuelType: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    >
                                        <option value="">{language === 'ar' ? 'الكل' : 'All'}</option>
                                        <option value="Petrol">{language === 'ar' ? 'بنزين' : 'Petrol'}</option>
                                        <option value="Diesel">{language === 'ar' ? 'ديزل' : 'Diesel'}</option>
                                        <option value="Electric">{language === 'ar' ? 'كهربائي' : 'Electric'}</option>
                                        <option value="Hybrid">{language === 'ar' ? 'هايبرد' : 'Hybrid'}</option>
                                    </select>
                                </div>

                                {/* Transmission */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        {language === 'ar' ? 'ناقل الحركة' : 'Transmission'}
                                    </label>
                                    <select
                                        value={filters.transmission}
                                        onChange={(e) => setFilters({ ...filters, transmission: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    >
                                        <option value="">{language === 'ar' ? 'الكل' : 'All'}</option>
                                        <option value="Automatic">{language === 'ar' ? 'أوتوماتيك' : 'Automatic'}</option>
                                        <option value="Manual">{language === 'ar' ? 'يدوي' : 'Manual'}</option>
                                    </select>
                                </div>
                            </div>

                            {/* Filter Actions */}
                            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                                <button
                                    onClick={() => {
                                        setFilters({ minPrice: '', maxPrice: '', minYear: '', maxYear: '', fuelType: '', transmission: '' });
                                        setSearchQuery('');
                                    }}
                                    className="text-sm text-gray-500 hover:text-gray-700"
                                >
                                    {language === 'ar' ? 'مسح الكل' : 'Clear all'}
                                </button>
                                <span className="text-sm text-gray-500">
                                    {filteredAuctions.length} {language === 'ar' ? 'نتيجة' : 'results'}
                                </span>
                            </div>
                        </motion.div>
                    )}

                    {/* Quick Filters */}
                    <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                            <button
                                onClick={() => setTimeFilter('all')}
                                className={cn(
                                    "btn btn-sm",
                                    timeFilter === 'all' ? "btn-primary" : "btn-outline"
                                )}
                            >
                                {language === 'ar' ? 'جميع المزادات' : 'All Auctions'}
                            </button>
                            <button
                                onClick={() => setTimeFilter('ending_soon')}
                                className={cn(
                                    "btn btn-sm",
                                    timeFilter === 'ending_soon' ? "btn-accent" : "btn-outline"
                                )}
                            >
                                <Clock className="w-4 h-4" />
                                {t('auction.endingSoon')}
                            </button>
                        </div>

                        <span className="text-sm text-gray-500">
                            {filteredAuctions.length} {language === 'ar' ? 'مزادات' : 'auctions'}
                        </span>
                    </div>
                </div>

                {/* Auctions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredAuctions.map((auction, index) => (
                        <motion.div
                            key={auction.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                        >
                            <AuctionCard auction={auction} />
                        </motion.div>
                    ))}
                </div>

                {filteredAuctions.length === 0 && !isLoading && (
                    <div className="text-center py-16">
                        <div className="text-gray-400 text-6xl mb-4">🔨</div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('vehicles.noResults')}</h3>
                        <p className="text-gray-500">{t('vehicles.noResultsDescription')}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
