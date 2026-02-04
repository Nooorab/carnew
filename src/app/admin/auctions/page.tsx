'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import {
    Gavel,
    Plus,
    Clock,
    Users,
    CheckCircle,
    XCircle,
    Pause,
    Play,
} from 'lucide-react';

// Mock auctions data
const auctions = [
    { id: 'a1', vehicle: 'BMW X5 xDrive40i 2022', currentBid: 2450000, reservePrice: 2500000, reserveMet: false, bidCount: 12, endTime: '2024-12-29T14:00:00', status: 'active' },
    { id: 'a2', vehicle: 'Mercedes-Benz C 300 2021', currentBid: 1850000, reservePrice: 1800000, reserveMet: true, bidCount: 8, endTime: '2024-12-29T16:30:00', status: 'active' },
    { id: 'a3', vehicle: 'Audi A4 Avant 2023', currentBid: 2100000, reservePrice: 2000000, reserveMet: true, bidCount: 15, endTime: '2024-12-28T10:15:00', status: 'ending' },
    { id: 'a4', vehicle: 'Tesla Model 3 2023', currentBid: 3200000, reservePrice: 3100000, reserveMet: true, bidCount: 22, endTime: '2024-12-27T18:00:00', status: 'ended' },
    { id: 'a5', vehicle: 'Volvo XC90 T8 2021', currentBid: 0, reservePrice: 2800000, reserveMet: false, bidCount: 0, endTime: '2024-12-30T12:00:00', status: 'scheduled' },
];

const statusConfig = {
    scheduled: { label: 'Scheduled', labelAr: 'مجدول', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
    active: { label: 'Active', labelAr: 'نشط', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
    ending: { label: 'Ending Soon', labelAr: 'ينتهي قريباً', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
    ended: { label: 'Ended', labelAr: 'انتهى', color: 'text-neutral-400', bg: 'bg-neutral-500/10', border: 'border-neutral-500/30' },
    sold: { label: 'Sold', labelAr: 'مباع', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
};

function formatTimeRemaining(endTime: string): string {
    const end = new Date(endTime);
    const now = new Date();
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) return 'Ended';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}

export default function AdminAuctionsPage() {
    const { language } = useLanguage();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white">
                        {language === 'ar' ? 'إدارة المزادات' : 'Auction Management'}
                    </h1>
                    <p className="text-neutral-400 mt-1">
                        {language === 'ar' ? `${auctions.length} مزادات` : `${auctions.length} auctions`}
                    </p>
                </div>
                <Link
                    href="/admin/auctions/new"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-orange-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-red-500/25 transition-all"
                >
                    <Plus className="w-4 h-4" />
                    {language === 'ar' ? 'إنشاء مزاد' : 'Create Auction'}
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                <button className="px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg font-medium">
                    {language === 'ar' ? 'الكل' : 'All'} ({auctions.length})
                </button>
                <button className="px-4 py-2 bg-neutral-800/50 text-neutral-400 border border-white/10 rounded-lg font-medium hover:bg-neutral-800 transition-colors">
                    {language === 'ar' ? 'نشط' : 'Active'} (2)
                </button>
                <button className="px-4 py-2 bg-neutral-800/50 text-neutral-400 border border-white/10 rounded-lg font-medium hover:bg-neutral-800 transition-colors">
                    {language === 'ar' ? 'مجدول' : 'Scheduled'} (1)
                </button>
                <button className="px-4 py-2 bg-neutral-800/50 text-neutral-400 border border-white/10 rounded-lg font-medium hover:bg-neutral-800 transition-colors">
                    {language === 'ar' ? 'انتهى' : 'Ended'} (2)
                </button>
            </div>

            {/* Auctions grid */}
            <div className="grid lg:grid-cols-2 gap-4">
                {auctions.map((auction) => {
                    const status = statusConfig[auction.status as keyof typeof statusConfig];
                    const timeRemaining = formatTimeRemaining(auction.endTime);

                    return (
                        <div
                            key={auction.id}
                            className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6 hover:border-white/10 transition-colors"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-neutral-800 flex items-center justify-center">
                                        <Gavel className="w-6 h-6 text-neutral-500" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-white">{auction.vehicle}</p>
                                        <p className="text-sm text-neutral-500">ID: {auction.id}</p>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 ${status.bg} ${status.color} border ${status.border} rounded-full text-sm font-medium`}>
                                    {language === 'ar' ? status.labelAr : status.label}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <p className="text-neutral-500 text-sm mb-1">
                                        {language === 'ar' ? 'المزايدة الحالية' : 'Current Bid'}
                                    </p>
                                    <p className="text-lg font-semibold text-white">
                                        {auction.currentBid > 0 ? `${auction.currentBid.toLocaleString()} SYP` : '-'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-neutral-500 text-sm mb-1">
                                        {language === 'ar' ? 'الحد الأدنى' : 'Reserve'}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <p className="text-lg font-semibold text-white">
                                            {auction.reservePrice.toLocaleString()}
                                        </p>
                                        {auction.reserveMet ? (
                                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        ) : (
                                            <XCircle className="w-4 h-4 text-amber-500" />
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                <div className="flex items-center gap-4 text-sm text-neutral-400">
                                    <span className="flex items-center gap-1">
                                        <Users className="w-4 h-4" />
                                        {auction.bidCount} {language === 'ar' ? 'مزايدات' : 'bids'}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        {timeRemaining}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    {auction.status === 'active' && (
                                        <button className="p-2 text-neutral-400 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors">
                                            <Pause className="w-4 h-4" />
                                        </button>
                                    )}
                                    {auction.status === 'scheduled' && (
                                        <button className="p-2 text-neutral-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors">
                                            <Play className="w-4 h-4" />
                                        </button>
                                    )}
                                    <Link
                                        href={`/admin/auctions/${auction.id}`}
                                        className="px-3 py-1.5 bg-neutral-800 text-neutral-300 rounded-lg text-sm hover:bg-neutral-700 transition-colors"
                                    >
                                        {language === 'ar' ? 'التفاصيل' : 'Details'}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
