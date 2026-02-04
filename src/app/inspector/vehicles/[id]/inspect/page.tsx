'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import {
    INSPECTION_CATEGORIES,
    EV_BATTERY_CATEGORY,
    getMileageInterval,
    getTireCondition,
    type InspectionStatus,
    type TireMeasurement,
} from '@/data/inspection-checklist';
import {
    ArrowLeft,
    Save,
    Send,
    Camera,
    Check,
    AlertTriangle,
    X,
    MinusCircle,
    ChevronDown,
    ChevronUp,
    Car,
    Info,
    Loader2,
} from 'lucide-react';

interface CategoryResults {
    [itemId: string]: {
        status: InspectionStatus;
        notes: string;
        photoUrl?: string;
    };
}

interface Vehicle {
    id: string;
    make: string;
    model: string;
    year: number;
    vin: string;
    mileage: number;
    fuelType: string;
    transmission: string;
    color: string;
    isElectric: boolean;
}

export default function InspectionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const { language, direction } = useLanguage();
    const [activeCategory, setActiveCategory] = useState(INSPECTION_CATEGORIES[0].id);
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
    const [results, setResults] = useState<CategoryResults>({});
    const [tires, setTires] = useState<TireMeasurement[]>([
        { position: 'front_left', depth: 6, condition: 'good' },
        { position: 'front_right', depth: 6, condition: 'good' },
        { position: 'rear_left', depth: 5, condition: 'good' },
        { position: 'rear_right', depth: 5, condition: 'good' },
    ]);
    const [vehicle, setVehicle] = useState<Vehicle | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    // Fetch vehicle data
    useEffect(() => {
        async function fetchVehicle() {
            try {
                const response = await fetch(`/api/vehicles/${id}`);
                const data = await response.json();
                if (data.success) {
                    setVehicle({
                        ...data.vehicle,
                        isElectric: data.vehicle.fuelType === 'Electric' || data.vehicle.fuelType.includes('Hybrid'),
                    });
                } else {
                    setError('Vehicle not found');
                }
            } catch {
                setError('Failed to load vehicle');
            } finally {
                setIsLoading(false);
            }
        }
        fetchVehicle();
    }, [id]);

    // Calculate overall score based on category results
    const calculateOverallScore = () => {
        const categoryScores: { [key: string]: number } = {};
        let totalItems = 0;
        let passedItems = 0;

        for (const category of INSPECTION_CATEGORIES) {
            let categoryPassed = 0;
            let categoryTotal = category.items.length;

            for (const item of category.items) {
                const result = results[item.id];
                if (result?.status === 'pass') {
                    passedItems++;
                    categoryPassed++;
                }
                totalItems++;
            }

            categoryScores[category.id] = categoryTotal > 0 ? Math.round((categoryPassed / categoryTotal) * 100) : 0;
        }

        return {
            overall: totalItems > 0 ? Math.round((passedItems / totalItems) * 100) : 0,
            categories: categoryScores,
        };
    };

    // Submit inspection to API
    const handleSubmit = async () => {
        if (!vehicle) return;

        setIsSubmitting(true);
        setError(null);

        try {
            const scores = calculateOverallScore();

            // Build category data
            const getCategoryData = (categoryId: string) => {
                const category = INSPECTION_CATEGORIES.find(c => c.id === categoryId);
                if (!category) return { status: 'pass', score: 0, notes: '' };

                let passed = 0;
                let warnings = 0;
                let fails = 0;
                const notes: string[] = [];

                for (const item of category.items) {
                    const result = results[item.id];
                    if (result?.status === 'pass') passed++;
                    else if (result?.status === 'warning') {
                        warnings++;
                        if (result.notes) notes.push(result.notes);
                    }
                    else if (result?.status === 'fail') {
                        fails++;
                        if (result.notes) notes.push(result.notes);
                    }
                }

                const total = category.items.length;
                const score = total > 0 ? Math.round((passed / total) * 100) : 0;
                const status = fails > 0 ? 'fail' : warnings > 0 ? 'warning' : 'pass';

                return { status, score, notes: notes.join('; ') };
            };

            // Build remarks from warning/fail items
            const remarks: Array<{ category: string; description: string; severity: string }> = [];
            for (const category of INSPECTION_CATEGORIES) {
                for (const item of category.items) {
                    const result = results[item.id];
                    if (result?.status === 'warning' || result?.status === 'fail') {
                        remarks.push({
                            category: category.id,
                            description: result.notes || `${item.nameEn}: ${result.status}`,
                            severity: result.status,
                        });
                    }
                }
            }

            const inspectionData = {
                vehicleId: vehicle.id,
                overallScore: scores.overall,
                engineGearbox: getCategoryData('engine_gearbox'),
                brakes: getCategoryData('brakes'),
                techEquipment: getCategoryData('tech_equipment'),
                body: getCategoryData('body'),
                interior: getCategoryData('interior'),
                tires: tires.map(t => ({
                    position: t.position,
                    depth: t.depth,
                    brand: 'Unknown',
                })),
                remarks,
                certified: scores.overall >= 80,
                certifiedPlus: scores.overall >= 90,
            };

            const response = await fetch('/api/inspections', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(inspectionData),
            });

            const data = await response.json();

            if (data.success) {
                setSubmitSuccess(true);
                setTimeout(() => {
                    router.push('/inspector/vehicles');
                }, 2000);
            } else {
                setError(data.error || 'Failed to submit inspection');
            }
        } catch {
            setError('Failed to submit inspection');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
            </div>
        );
    }

    if (error && !vehicle) {
        return (
            <div className="text-center py-12">
                <p className="text-red-400">{error}</p>
                <Link href="/inspector/vehicles" className="text-amber-500 hover:underline mt-4 inline-block">
                    {language === 'ar' ? 'العودة للمركبات' : 'Back to vehicles'}
                </Link>
            </div>
        );
    }

    if (!vehicle) return null;

    const mileageInterval = getMileageInterval(vehicle.mileage / 10);

    // Get all categories including EV battery if applicable
    const allCategories = vehicle.isElectric || vehicle.fuelType.includes('Hybrid')
        ? [EV_BATTERY_CATEGORY, ...INSPECTION_CATEGORIES]
        : INSPECTION_CATEGORIES;

    const currentCategory = allCategories.find((c) => c.id === activeCategory) || allCategories[0];

    const setItemStatus = (itemId: string, status: InspectionStatus) => {
        setResults((prev) => ({
            ...prev,
            [itemId]: { ...prev[itemId], status, notes: prev[itemId]?.notes || '' },
        }));
    };

    const setItemNotes = (itemId: string, notes: string) => {
        setResults((prev) => ({
            ...prev,
            [itemId]: { ...prev[itemId], notes, status: prev[itemId]?.status || 'not_tested' },
        }));
    };

    const toggleExpand = (itemId: string) => {
        setExpandedItems((prev) => {
            const next = new Set(prev);
            if (next.has(itemId)) {
                next.delete(itemId);
            } else {
                next.add(itemId);
            }
            return next;
        });
    };

    const updateTireDepth = (position: TireMeasurement['position'], depth: number) => {
        setTires((prev) =>
            prev.map((tire) =>
                tire.position === position
                    ? { ...tire, depth, condition: getTireCondition(depth) }
                    : tire
            )
        );
    };

    const getCategoryProgress = (categoryId: string) => {
        const category = allCategories.find((c) => c.id === categoryId);
        if (!category) return { completed: 0, total: 0, percentage: 0 };

        const total = category.items.length;
        const completed = category.items.filter(
            (item) => results[item.id]?.status && results[item.id]?.status !== 'not_tested'
        ).length;

        return { completed, total, percentage: Math.round((completed / total) * 100) };
    };

    const getTotalProgress = () => {
        let total = 0;
        let completed = 0;
        for (const category of allCategories) {
            total += category.items.length;
            completed += category.items.filter(
                (item) => results[item.id]?.status && results[item.id]?.status !== 'not_tested'
            ).length;
        }
        return { completed, total, percentage: Math.round((completed / total) * 100) };
    };

    const totalProgress = getTotalProgress();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/inspector/vehicles"
                        className="p-2 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft className={`w-5 h-5 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                    </Link>
                    <div>
                        <h1 className="text-xl lg:text-2xl font-bold text-white">
                            {vehicle.make} {vehicle.model} {vehicle.year}
                        </h1>
                        <p className="text-neutral-400 text-sm mt-0.5">
                            VIN: {vehicle.vin} • {vehicle.mileage.toLocaleString()} km
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-800 text-neutral-300 rounded-lg hover:bg-neutral-700 transition-colors">
                        <Save className="w-4 h-4" />
                        {language === 'ar' ? 'حفظ' : 'Save Draft'}
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || submitSuccess}
                        className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-medium rounded-lg hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Send className="w-4 h-4" />
                        )}
                        {isSubmitting
                            ? (language === 'ar' ? 'جاري الإرسال...' : 'Submitting...')
                            : (language === 'ar' ? 'إرسال' : 'Submit')}
                    </button>
                </div>
            </div>

            {/* Success message */}
            {submitSuccess && (
                <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3">
                    <Check className="w-5 h-5 text-emerald-400" />
                    <p className="text-emerald-400">
                        {language === 'ar' ? 'تم إرسال الفحص بنجاح! جاري التحويل...' : 'Inspection submitted successfully! Redirecting...'}
                    </p>
                </div>
            )}

            {/* Error message */}
            {error && (
                <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-4 flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <p className="text-red-400">{error}</p>
                </div>
            )}

            {/* Progress bar */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-neutral-400 text-sm">
                        {language === 'ar' ? 'تقدم الفحص' : 'Inspection Progress'}
                    </span>
                    <span className="text-white font-medium">
                        {totalProgress.completed}/{totalProgress.total} ({totalProgress.percentage}%)
                    </span>
                </div>
                <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-300"
                        style={{ width: `${totalProgress.percentage}%` }}
                    />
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

            {/* Main inspection area */}
            <div className="grid lg:grid-cols-4 gap-6">
                {/* Category sidebar */}
                <div className="lg:col-span-1 space-y-2">
                    {allCategories.map((category) => {
                        const progress = getCategoryProgress(category.id);
                        const isActive = activeCategory === category.id;
                        return (
                            <button
                                key={category.id}
                                onClick={() => setActiveCategory(category.id)}
                                className={`w-full text-left p-4 rounded-xl transition-all ${isActive
                                    ? 'bg-amber-500/20 border border-amber-500/30'
                                    : 'bg-neutral-900/50 border border-white/5 hover:border-white/10'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className={`font-medium ${isActive ? 'text-amber-400' : 'text-white'}`}>
                                        {language === 'ar' ? category.nameAr : category.nameEn}
                                    </span>
                                    <span className="text-xs text-neutral-400">
                                        {progress.completed}/{progress.total}
                                    </span>
                                </div>
                                <div className="h-1.5 bg-neutral-800 rounded-full overflow-hidden mt-2">
                                    <div
                                        className={`h-full rounded-full transition-all ${isActive ? 'bg-amber-500' : 'bg-neutral-600'
                                            }`}
                                        style={{ width: `${progress.percentage}%` }}
                                    />
                                </div>
                            </button>
                        );
                    })}

                    {/* Tire section button */}
                    <button
                        onClick={() => setActiveCategory('tires')}
                        className={`w-full text-left p-4 rounded-xl transition-all ${activeCategory === 'tires'
                            ? 'bg-amber-500/20 border border-amber-500/30'
                            : 'bg-neutral-900/50 border border-white/5 hover:border-white/10'
                            }`}
                    >
                        <span className={`font-medium ${activeCategory === 'tires' ? 'text-amber-400' : 'text-white'}`}>
                            {language === 'ar' ? 'الإطارات' : 'Tires & Rims'}
                        </span>
                    </button>
                </div>

                {/* Inspection checklist */}
                <div className="lg:col-span-3">
                    {activeCategory === 'tires' ? (
                        <TireInspection
                            tires={tires}
                            updateTireDepth={updateTireDepth}
                            language={language}
                        />
                    ) : (
                        <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                            <div className="p-4 lg:p-6 border-b border-white/5">
                                <h2 className="text-lg font-semibold text-white">
                                    {language === 'ar' ? currentCategory.nameAr : currentCategory.nameEn}
                                </h2>
                                <p className="text-neutral-400 text-sm mt-1">
                                    {currentCategory.items.length} {language === 'ar' ? 'نقاط فحص' : 'inspection points'}
                                </p>
                            </div>
                            <div className="divide-y divide-white/5">
                                {currentCategory.items.map((item) => {
                                    const result = results[item.id];
                                    const isExpanded = expandedItems.has(item.id);
                                    const status = result?.status || 'not_tested';

                                    return (
                                        <div key={item.id} className="p-4 lg:p-6">
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-white">
                                                        {language === 'ar' ? item.nameAr : item.nameEn}
                                                    </p>
                                                </div>

                                                {/* Status buttons */}
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => setItemStatus(item.id, 'pass')}
                                                        className={`p-2 rounded-lg transition-colors ${status === 'pass'
                                                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                            : 'bg-neutral-800 text-neutral-400 hover:text-emerald-400'
                                                            }`}
                                                        title="Pass"
                                                    >
                                                        <Check className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => setItemStatus(item.id, 'warning')}
                                                        className={`p-2 rounded-lg transition-colors ${status === 'warning'
                                                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                                            : 'bg-neutral-800 text-neutral-400 hover:text-amber-400'
                                                            }`}
                                                        title="Warning"
                                                    >
                                                        <AlertTriangle className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => setItemStatus(item.id, 'fail')}
                                                        className={`p-2 rounded-lg transition-colors ${status === 'fail'
                                                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                            : 'bg-neutral-800 text-neutral-400 hover:text-red-400'
                                                            }`}
                                                        title="Fail"
                                                    >
                                                        <X className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => setItemStatus(item.id, 'not_tested')}
                                                        className={`p-2 rounded-lg transition-colors ${status === 'not_tested'
                                                            ? 'bg-neutral-700 text-neutral-300 border border-neutral-600'
                                                            : 'bg-neutral-800 text-neutral-400 hover:text-neutral-300'
                                                            }`}
                                                        title="Not Tested"
                                                    >
                                                        <MinusCircle className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => toggleExpand(item.id)}
                                                        className="p-2 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
                                                    >
                                                        {isExpanded ? (
                                                            <ChevronUp className="w-5 h-5" />
                                                        ) : (
                                                            <ChevronDown className="w-5 h-5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Expanded section */}
                                            {isExpanded && (
                                                <div className="mt-4 space-y-4">
                                                    <textarea
                                                        value={result?.notes || ''}
                                                        onChange={(e) => setItemNotes(item.id, e.target.value)}
                                                        placeholder={language === 'ar' ? 'أضف ملاحظات...' : 'Add notes...'}
                                                        className="w-full px-4 py-3 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50 resize-none"
                                                        rows={3}
                                                    />
                                                    <button className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-800 text-neutral-300 rounded-lg hover:bg-neutral-700 transition-colors">
                                                        <Camera className="w-4 h-4" />
                                                        {language === 'ar' ? 'إضافة صورة' : 'Add Photo'}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Tire inspection component
function TireInspection({
    tires,
    updateTireDepth,
    language,
}: {
    tires: TireMeasurement[];
    updateTireDepth: (position: TireMeasurement['position'], depth: number) => void;
    language: string;
}) {
    const getTire = (position: TireMeasurement['position']) =>
        tires.find((t) => t.position === position)!;

    const getConditionColor = (condition: string) => {
        switch (condition) {
            case 'good':
                return 'text-emerald-400 bg-emerald-500/20 border-emerald-500/30';
            case 'warning':
                return 'text-amber-400 bg-amber-500/20 border-amber-500/30';
            case 'replace':
                return 'text-red-400 bg-red-500/20 border-red-500/30';
            default:
                return 'text-neutral-400 bg-neutral-500/20 border-neutral-500/30';
        }
    };

    return (
        <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
            <h2 className="text-lg font-semibold text-white mb-6">
                {language === 'ar' ? 'قياس عمق الإطارات' : 'Tire Depth Measurement'}
            </h2>

            {/* Car diagram */}
            <div className="relative max-w-md mx-auto mb-8">
                {/* Car body */}
                <div className="aspect-[2/3] bg-neutral-800/50 rounded-3xl border-2 border-neutral-700 relative">
                    {/* Car icon in center */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Car className="w-24 h-24 text-neutral-600" />
                    </div>

                    {/* Hood indicator */}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 text-neutral-500 text-xs">
                        {language === 'ar' ? 'أمام' : 'FRONT'}
                    </div>

                    {/* Trunk indicator */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-neutral-500 text-xs">
                        {language === 'ar' ? 'خلف' : 'REAR'}
                    </div>

                    {/* Front Left Tire */}
                    <div className="absolute -left-4 top-12">
                        <TireInput
                            tire={getTire('front_left')}
                            label={language === 'ar' ? 'أمامي أيسر' : 'FL'}
                            onChange={(depth) => updateTireDepth('front_left', depth)}
                            getConditionColor={getConditionColor}
                        />
                    </div>

                    {/* Front Right Tire */}
                    <div className="absolute -right-4 top-12">
                        <TireInput
                            tire={getTire('front_right')}
                            label={language === 'ar' ? 'أمامي أيمن' : 'FR'}
                            onChange={(depth) => updateTireDepth('front_right', depth)}
                            getConditionColor={getConditionColor}
                        />
                    </div>

                    {/* Rear Left Tire */}
                    <div className="absolute -left-4 bottom-12">
                        <TireInput
                            tire={getTire('rear_left')}
                            label={language === 'ar' ? 'خلفي أيسر' : 'RL'}
                            onChange={(depth) => updateTireDepth('rear_left', depth)}
                            getConditionColor={getConditionColor}
                        />
                    </div>

                    {/* Rear Right Tire */}
                    <div className="absolute -right-4 bottom-12">
                        <TireInput
                            tire={getTire('rear_right')}
                            label={language === 'ar' ? 'خلفي أيمن' : 'RR'}
                            onChange={(depth) => updateTireDepth('rear_right', depth)}
                            getConditionColor={getConditionColor}
                        />
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-500/30" />
                    <span className="text-neutral-400">{language === 'ar' ? 'جيد (4+ مم)' : 'Good (4+ mm)'}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/30" />
                    <span className="text-neutral-400">{language === 'ar' ? 'تحذير (3 مم)' : 'Warning (3 mm)'}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-red-500/20 border border-red-500/30" />
                    <span className="text-neutral-400">{language === 'ar' ? 'استبدال (<3 مم)' : 'Replace (<3 mm)'}</span>
                </div>
            </div>
        </div>
    );
}

// Individual tire input
function TireInput({
    tire,
    label,
    onChange,
    getConditionColor,
}: {
    tire: TireMeasurement;
    label: string;
    onChange: (depth: number) => void;
    getConditionColor: (condition: string) => string;
}) {
    return (
        <div className={`p-3 rounded-xl border ${getConditionColor(tire.condition)} min-w-[80px]`}>
            <p className="text-xs text-center mb-1 opacity-70">{label}</p>
            <div className="flex items-center justify-center gap-1">
                <input
                    type="number"
                    value={tire.depth}
                    onChange={(e) => onChange(Number(e.target.value))}
                    min={0}
                    max={12}
                    className="w-10 text-center bg-transparent font-bold text-lg focus:outline-none"
                />
                <span className="text-xs opacity-70">mm</span>
            </div>
        </div>
    );
}
