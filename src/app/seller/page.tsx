'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import {
    Car,
    DollarSign,
    Clock,
    ArrowRight,
    CheckCircle,
    Gavel,
} from 'lucide-react';

// Mock seller data
const stats = [
    { id: 1, labelEn: 'Active Listings', labelAr: 'القوائم النشطة', value: 3, icon: Car, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { id: 2, labelEn: 'Total Sold', labelAr: 'إجمالي المبيعات', value: 12, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { id: 3, labelEn: 'Pending Review', labelAr: 'في انتظار المراجعة', value: 2, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { id: 4, labelEn: 'Total Earnings', labelAr: 'إجمالي الأرباح', value: '12.5M', icon: DollarSign, color: 'text-purple-400', bg: 'bg-purple-500/10' },
];

const recentVehicles = [
    { id: 'v1', make: 'Toyota', model: 'Camry', year: 2021, status: 'listed', currentBid: 1850000, bidCount: 8 },
    { id: 'v2', make: 'Honda', model: 'Accord', year: 2022, status: 'inspection', currentBid: 0, bidCount: 0 },
    { id: 'v3', make: 'Mazda', model: 'CX-5', year: 2020, status: 'sold', currentBid: 1250000, bidCount: 15 },
];

const statusConfig = {
    pending: { label: 'Pending', labelAr: 'معلق', color: 'text-amber-400', bg: 'bg-amber-500/10' },
    inspection: { label: 'In Inspection', labelAr: 'قيد الفحص', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    listed: { label: 'Listed', labelAr: 'معروض', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    sold: { label: 'Sold', labelAr: 'مباع', color: 'text-purple-400', bg: 'bg-purple-500/10' },
};

export default function SellerDashboardPage() {
    const { language, direction } = useLanguage();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white">
                        {language === 'ar' ? 'مرحباً!' : 'Welcome!'}
                    </h1>
                    <p className="text-neutral-400 mt-1">
                        {language === 'ar' ? 'إليك نظرة عامة على نشاطك' : "Here's an overview of your activity"}
                    </p>
                </div>
                <Link
                    href="/seller/submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                >
                    <Car className="w-5 h-5" />
                    {language === 'ar' ? 'بيع مركبة جديدة' : 'Sell New Vehicle'}
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={stat.id}
                            className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6"
                        >
                            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
                                <Icon className={`w-5 h-5 ${stat.color}`} />
                            </div>
                            <p className="text-2xl font-bold text-white">{stat.value}</p>
                            <p className="text-sm text-neutral-400 mt-1">
                                {language === 'ar' ? stat.labelAr : stat.labelEn}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* How it works */}
            <div className="bg-gradient-to-br from-emerald-500/10 to-teal-600/10 border border-emerald-500/30 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-emerald-400 mb-4">
                    {language === 'ar' ? 'كيف يعمل البيع معنا' : 'How Selling Works'}
                </h3>
                <div className="grid lg:grid-cols-4 gap-4">
                    {[
                        { step: 1, labelEn: 'Submit your vehicle details & get free valuation', labelAr: 'قدم تفاصيل مركبتك واحصل على تقييم مجاني' },
                        { step: 2, labelEn: 'We pick up your car for inspection', labelAr: 'نستلم سيارتك للفحص' },
                        { step: 3, labelEn: 'Your car goes to auction', labelAr: 'سيارتك تذهب للمزاد' },
                        { step: 4, labelEn: 'Get paid securely after sale', labelAr: 'احصل على الدفع بشكل آمن بعد البيع' },
                    ].map((item) => (
                        <div key={item.step} className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold flex-shrink-0">
                                {item.step}
                            </div>
                            <p className="text-neutral-300 text-sm">
                                {language === 'ar' ? item.labelAr : item.labelEn}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent vehicles */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl">
                <div className="flex items-center justify-between p-4 lg:p-6 border-b border-white/5">
                    <h3 className="font-semibold text-white">
                        {language === 'ar' ? 'مركباتك الأخيرة' : 'Your Recent Vehicles'}
                    </h3>
                    <Link
                        href="/seller/vehicles"
                        className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                    >
                        {language === 'ar' ? 'عرض الكل' : 'View All'}
                        <ArrowRight className={`w-4 h-4 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                    </Link>
                </div>
                <div className="divide-y divide-white/5">
                    {recentVehicles.map((vehicle) => {
                        const status = statusConfig[vehicle.status as keyof typeof statusConfig];
                        return (
                            <div key={vehicle.id} className="flex items-center justify-between p-4 lg:px-6 hover:bg-white/5 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-neutral-800 flex items-center justify-center">
                                        <Car className="w-6 h-6 text-neutral-500" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-white">
                                            {vehicle.make} {vehicle.model} {vehicle.year}
                                        </p>
                                        <span className={`text-sm ${status.color}`}>
                                            {language === 'ar' ? status.labelAr : status.label}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    {vehicle.status === 'listed' && (
                                        <>
                                            <p className="font-semibold text-white">
                                                {vehicle.currentBid.toLocaleString()} {language === 'ar' ? 'ل.س' : 'SYP'}
                                            </p>
                                            <p className="text-sm text-neutral-500 flex items-center gap-1 justify-end">
                                                <Gavel className="w-3 h-3" />
                                                {vehicle.bidCount} {language === 'ar' ? 'مزايدات' : 'bids'}
                                            </p>
                                        </>
                                    )}
                                    {vehicle.status === 'sold' && (
                                        <p className="font-semibold text-emerald-400">
                                            {language === 'ar' ? 'مباع بـ' : 'Sold for'} {vehicle.currentBid.toLocaleString()}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
