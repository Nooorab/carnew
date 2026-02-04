'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import {
    Car,
    AlertTriangle,
    Calendar,
    Eye,
    Download,
    Filter,
} from 'lucide-react';

// Mock completed inspections data
const completedInspections = [
    {
        id: 'i1',
        vehicle: {
            make: 'Volvo',
            model: 'XC90 T8',
            year: 2023,
            vin: 'YV4A22PK5M1123456',
        },
        completedAt: '2024-12-27T10:30:00',
        status: 'certified' as const,
        score: 95,
        issues: 2,
        categories: {
            engine: 'pass',
            brakes: 'pass',
            tech: 'pass',
            body: 'warning',
            interior: 'pass',
        },
    },
    {
        id: 'i2',
        vehicle: {
            make: 'Audi',
            model: 'A4 Avant',
            year: 2022,
            vin: 'WAUZZZF43NA123456',
        },
        completedAt: '2024-12-27T09:15:00',
        status: 'approved' as const,
        score: 88,
        issues: 4,
        categories: {
            engine: 'pass',
            brakes: 'pass',
            tech: 'warning',
            body: 'warning',
            interior: 'pass',
        },
    },
    {
        id: 'i3',
        vehicle: {
            make: 'Ford',
            model: 'Focus ST',
            year: 2019,
            vin: 'WF0XXXGCDXK123456',
        },
        completedAt: '2024-12-26T16:45:00',
        status: 'issues' as const,
        score: 72,
        issues: 8,
        categories: {
            engine: 'warning',
            brakes: 'fail',
            tech: 'pass',
            body: 'warning',
            interior: 'warning',
        },
    },
    {
        id: 'i4',
        vehicle: {
            make: 'BMW',
            model: '330i xDrive',
            year: 2021,
            vin: 'WBA5R7C51LF123456',
        },
        completedAt: '2024-12-26T14:20:00',
        status: 'certified' as const,
        score: 97,
        issues: 1,
        categories: {
            engine: 'pass',
            brakes: 'pass',
            tech: 'pass',
            body: 'pass',
            interior: 'pass',
        },
    },
    {
        id: 'i5',
        vehicle: {
            make: 'Mercedes-Benz',
            model: 'GLC 300',
            year: 2020,
            vin: 'W1N0G8DB5LF123456',
        },
        completedAt: '2024-12-26T11:00:00',
        status: 'approved' as const,
        score: 85,
        issues: 5,
        categories: {
            engine: 'pass',
            brakes: 'pass',
            tech: 'warning',
            body: 'warning',
            interior: 'warning',
        },
    },
];

function formatDate(dateString: string, language: string): string {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return language === 'ar' ? 'اليوم' : 'Today';
    }
    if (date.toDateString() === yesterday.toDateString()) {
        return language === 'ar' ? 'أمس' : 'Yesterday';
    }
    return date.toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', {
        month: 'short',
        day: 'numeric',
    });
}

function formatTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
}

export default function MyInspectionsPage() {
    const { language, direction } = useLanguage();

    const statusLabels = {
        certified: { en: 'Certified', ar: 'معتمد' },
        approved: { en: 'Approved', ar: 'موافق عليه' },
        issues: { en: 'Has Issues', ar: 'يوجد مشاكل' },
    };

    const statusColors = {
        certified: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        approved: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
        issues: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    };

    const categoryColors = {
        pass: 'bg-emerald-500',
        warning: 'bg-amber-500',
        fail: 'bg-red-500',
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white">
                        {language === 'ar' ? 'فحوصاتي' : 'My Inspections'}
                    </h1>
                    <p className="text-neutral-400 mt-1">
                        {language === 'ar'
                            ? `${completedInspections.length} فحوصات مكتملة`
                            : `${completedInspections.length} completed inspections`}
                    </p>
                </div>
                <button className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-800 text-neutral-300 rounded-lg hover:bg-neutral-700 transition-colors">
                    <Filter className="w-4 h-4" />
                    {language === 'ar' ? 'تصفية' : 'Filter'}
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-emerald-400">
                        {completedInspections.filter((i) => i.status === 'certified').length}
                    </p>
                    <p className="text-sm text-emerald-400/70 mt-1">
                        {language === 'ar' ? 'معتمد' : 'Certified'}
                    </p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-400">
                        {completedInspections.filter((i) => i.status === 'approved').length}
                    </p>
                    <p className="text-sm text-blue-400/70 mt-1">
                        {language === 'ar' ? 'موافق عليه' : 'Approved'}
                    </p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-amber-400">
                        {completedInspections.filter((i) => i.status === 'issues').length}
                    </p>
                    <p className="text-sm text-amber-400/70 mt-1">
                        {language === 'ar' ? 'مشاكل' : 'Issues'}
                    </p>
                </div>
            </div>

            {/* Inspections list */}
            <div className="space-y-4">
                {completedInspections.map((inspection) => (
                    <div
                        key={inspection.id}
                        className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors"
                    >
                        <div className="p-4 lg:p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                                {/* Vehicle image placeholder */}
                                <div className="w-full lg:w-32 h-24 lg:h-20 rounded-xl bg-neutral-800 flex items-center justify-center flex-shrink-0">
                                    <Car className="w-10 h-10 text-neutral-600" />
                                </div>

                                {/* Vehicle info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                        <h3 className="text-lg font-semibold text-white">
                                            {inspection.vehicle.make} {inspection.vehicle.model} {inspection.vehicle.year}
                                        </h3>
                                        <span
                                            className={`px-2 py-0.5 text-xs font-medium rounded-full border ${statusColors[inspection.status]
                                                }`}
                                        >
                                            {language === 'ar'
                                                ? statusLabels[inspection.status].ar
                                                : statusLabels[inspection.status].en}
                                        </span>
                                    </div>

                                    <p className="text-sm text-neutral-400 font-mono">
                                        VIN: {inspection.vehicle.vin}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-neutral-400">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {formatDate(inspection.completedAt, language)} {formatTime(inspection.completedAt)}
                                        </span>
                                        {inspection.issues > 0 && (
                                            <span className="flex items-center gap-1 text-amber-400">
                                                <AlertTriangle className="w-4 h-4" />
                                                {inspection.issues} {language === 'ar' ? 'ملاحظات' : 'issues'}
                                            </span>
                                        )}
                                    </div>

                                    {/* Category indicators */}
                                    <div className="flex items-center gap-2 mt-3">
                                        {Object.entries(inspection.categories).map(([cat, status]) => (
                                            <div
                                                key={cat}
                                                className={`w-8 h-1.5 rounded-full ${categoryColors[status as keyof typeof categoryColors]}`}
                                                title={cat}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Score */}
                                <div className="flex items-center gap-4">
                                    <div className="text-center">
                                        <div className="relative w-16 h-16">
                                            <svg className="w-16 h-16 -rotate-90">
                                                <circle
                                                    cx="32"
                                                    cy="32"
                                                    r="28"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                    fill="none"
                                                    className="text-neutral-800"
                                                />
                                                <circle
                                                    cx="32"
                                                    cy="32"
                                                    r="28"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                    fill="none"
                                                    strokeDasharray={`${inspection.score * 1.76} 176`}
                                                    className={
                                                        inspection.score >= 90
                                                            ? 'text-emerald-500'
                                                            : inspection.score >= 75
                                                                ? 'text-blue-500'
                                                                : 'text-amber-500'
                                                    }
                                                />
                                            </svg>
                                            <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">
                                                {inspection.score}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-col gap-2">
                                        <button className="p-2 bg-neutral-800 text-neutral-400 rounded-lg hover:text-white hover:bg-neutral-700 transition-colors">
                                            <Eye className="w-5 h-5" />
                                        </button>
                                        <button className="p-2 bg-neutral-800 text-neutral-400 rounded-lg hover:text-white hover:bg-neutral-700 transition-colors">
                                            <Download className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
