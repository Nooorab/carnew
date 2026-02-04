'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import {
    TrendingUp,
    TrendingDown,
    Car,
    CheckCircle2,
    AlertTriangle,
    Clock,
    BarChart3,
} from 'lucide-react';

export default function ReportsPage() {
    const { language } = useLanguage();

    const weeklyStats = [
        { day: 'Mon', count: 5 },
        { day: 'Tue', count: 7 },
        { day: 'Wed', count: 4 },
        { day: 'Thu', count: 8 },
        { day: 'Fri', count: 6 },
        { day: 'Sat', count: 3 },
        { day: 'Sun', count: 0 },
    ];

    const maxCount = Math.max(...weeklyStats.map((s) => s.count));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-white">
                    {language === 'ar' ? 'التقارير والإحصائيات' : 'Reports & Statistics'}
                </h1>
                <p className="text-neutral-400 mt-1">
                    {language === 'ar' ? 'نظرة عامة على أدائك' : 'Overview of your performance'}
                </p>
            </div>

            {/* Period selector */}
            <div className="flex gap-2">
                <button className="px-4 py-2 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-lg font-medium">
                    {language === 'ar' ? 'هذا الأسبوع' : 'This Week'}
                </button>
                <button className="px-4 py-2 bg-neutral-800/50 text-neutral-400 border border-white/10 rounded-lg font-medium hover:bg-neutral-800 transition-colors">
                    {language === 'ar' ? 'هذا الشهر' : 'This Month'}
                </button>
                <button className="px-4 py-2 bg-neutral-800/50 text-neutral-400 border border-white/10 rounded-lg font-medium hover:bg-neutral-800 transition-colors">
                    {language === 'ar' ? 'هذا العام' : 'This Year'}
                </button>
            </div>

            {/* Summary stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                            <Car className="w-5 h-5 text-blue-400" />
                        </div>
                        <div className="flex items-center gap-1 text-emerald-400 text-sm">
                            <TrendingUp className="w-4 h-4" />
                            +12%
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-white">33</p>
                    <p className="text-sm text-neutral-400 mt-1">
                        {language === 'ar' ? 'إجمالي الفحوصات' : 'Total Inspections'}
                    </p>
                </div>

                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div className="flex items-center gap-1 text-emerald-400 text-sm">
                            <TrendingUp className="w-4 h-4" />
                            +5%
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-white">28</p>
                    <p className="text-sm text-neutral-400 mt-1">
                        {language === 'ar' ? 'معتمد/موافق عليه' : 'Certified/Approved'}
                    </p>
                </div>

                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-amber-400" />
                        </div>
                        <div className="flex items-center gap-1 text-red-400 text-sm">
                            <TrendingDown className="w-4 h-4" />
                            -3%
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-white">5</p>
                    <p className="text-sm text-neutral-400 mt-1">
                        {language === 'ar' ? 'بها مشاكل' : 'With Issues'}
                    </p>
                </div>

                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                    <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-purple-400" />
                        </div>
                    </div>
                    <p className="text-2xl font-bold text-white">42m</p>
                    <p className="text-sm text-neutral-400 mt-1">
                        {language === 'ar' ? 'متوسط الوقت' : 'Avg. Time'}
                    </p>
                </div>
            </div>

            {/* Charts row */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Weekly chart */}
                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-white">
                            {language === 'ar' ? 'الفحوصات الأسبوعية' : 'Weekly Inspections'}
                        </h3>
                        <BarChart3 className="w-5 h-5 text-neutral-500" />
                    </div>
                    <div className="flex items-end justify-between gap-2 h-40">
                        {weeklyStats.map((day, index) => (
                            <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                <div
                                    className="w-full bg-gradient-to-t from-amber-500 to-orange-500 rounded-t-lg transition-all"
                                    style={{
                                        height: `${(day.count / maxCount) * 100}%`,
                                        minHeight: day.count > 0 ? '8px' : '0px',
                                    }}
                                />
                                <span className="text-xs text-neutral-500">{day.day}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Issue breakdown */}
                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-white">
                            {language === 'ar' ? 'توزيع المشاكل' : 'Issue Breakdown'}
                        </h3>
                    </div>
                    <div className="space-y-4">
                        {[
                            { label: language === 'ar' ? 'الهيكل' : 'Body', count: 12, color: 'bg-amber-500' },
                            { label: language === 'ar' ? 'التقنية' : 'Tech', count: 8, color: 'bg-blue-500' },
                            { label: language === 'ar' ? 'الداخلية' : 'Interior', count: 6, color: 'bg-purple-500' },
                            { label: language === 'ar' ? 'الفرامل' : 'Brakes', count: 4, color: 'bg-red-500' },
                            { label: language === 'ar' ? 'المحرك' : 'Engine', count: 2, color: 'bg-emerald-500' },
                        ].map((item, index) => (
                            <div key={index}>
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm text-neutral-300">{item.label}</span>
                                    <span className="text-sm text-neutral-400">{item.count}</span>
                                </div>
                                <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${item.color} rounded-full`}
                                        style={{ width: `${(item.count / 12) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Performance score */}
            <div className="bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-500/30 rounded-2xl p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-semibold text-amber-400">
                            {language === 'ar' ? 'درجة الأداء' : 'Performance Score'}
                        </h3>
                        <p className="text-neutral-300 text-sm mt-1">
                            {language === 'ar'
                                ? 'بناءً على جودة وسرعة الفحوصات'
                                : 'Based on inspection quality and speed'}
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative w-24 h-24">
                            <svg className="w-24 h-24 -rotate-90">
                                <circle
                                    cx="48"
                                    cy="48"
                                    r="40"
                                    stroke="currentColor"
                                    strokeWidth="6"
                                    fill="none"
                                    className="text-neutral-800"
                                />
                                <circle
                                    cx="48"
                                    cy="48"
                                    r="40"
                                    stroke="currentColor"
                                    strokeWidth="6"
                                    fill="none"
                                    strokeDasharray="226"
                                    strokeDashoffset="23"
                                    className="text-amber-500"
                                />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-white">
                                92
                            </span>
                        </div>
                        <div className="text-left">
                            <p className="text-2xl font-bold text-white">
                                {language === 'ar' ? 'ممتاز' : 'Excellent'}
                            </p>
                            <p className="text-sm text-neutral-400">
                                {language === 'ar' ? 'أعلى من 85% من الفنيين' : 'Top 15% of inspectors'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
