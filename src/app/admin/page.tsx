'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import { formatPrice } from '@/lib/utils';
import {
    Car,
    Gavel,
    Users,
    DollarSign,
    TrendingUp,
    TrendingDown,
    AlertCircle,
    Clock,
    ArrowRight,
    Loader2,
    ShieldAlert,
} from 'lucide-react';

// Types for API response
interface DashboardStats {
    totalUsers: number;
    totalVehicles: number;
    activeAuctions: number;
    totalBids: number;
    pendingVehicles: number;
    completedAuctions: number;
}

interface RecentUser {
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
}

interface RecentAuction {
    id: string;
    endTime: string;
    currentBid: number;
    bidCount: number;
    status: string;
    vehicle: {
        make: string;
        model: string;
        year: number;
    };
}

export default function AdminDashboardPage() {
    const { language, direction } = useLanguage();
    const { user, isLoading: authLoading, isAuthenticated } = useAuth();
    const router = useRouter();

    // Data states
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
    const [recentAuctions, setRecentAuctions] = useState<RecentAuction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    // Auth check - admin only
    useEffect(() => {
        if (!authLoading && (!isAuthenticated || user?.role !== 'admin')) {
            router.push('/auth/login?redirect=/admin');
        }
    }, [authLoading, isAuthenticated, user, router]);

    // Fetch dashboard data
    useEffect(() => {
        async function fetchDashboardData() {
            if (!isAuthenticated || user?.role !== 'admin') return;

            try {
                const response = await fetch('/api/admin/stats');
                const data = await response.json();

                if (response.status === 403) {
                    setError(language === 'ar' ? 'غير مصرح لك بالوصول' : 'Access denied');
                    return;
                }

                if (data.success) {
                    setStats(data.stats);
                    setRecentUsers(data.recentUsers || []);
                    setRecentAuctions(data.recentAuctions || []);
                } else {
                    setError(data.error || 'Failed to load dashboard');
                }
            } catch {
                setError('Failed to load dashboard data');
            } finally {
                setIsLoading(false);
            }
        }

        if (isAuthenticated && user?.role === 'admin') {
            fetchDashboardData();
        }
    }, [isAuthenticated, user, language]);

    // Loading state
    if (authLoading || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-red-500 mx-auto mb-4" />
                    <p className="text-neutral-400">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
                </div>
            </div>
        );
    }

    // Auth error
    if (!isAuthenticated || user?.role !== 'admin') {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-white mb-2">
                        {language === 'ar' ? 'الوصول مرفوض' : 'Access Denied'}
                    </h2>
                    <p className="text-neutral-400 mb-4">
                        {language === 'ar' ? 'هذه الصفحة للمسؤولين فقط' : 'This page is for admins only'}
                    </p>
                    <Link href="/dashboard" className="text-red-400 hover:text-red-300">
                        {language === 'ar' ? 'العودة للوحة التحكم' : 'Back to Dashboard'}
                    </Link>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-white mb-2">
                        {language === 'ar' ? 'حدث خطأ' : 'Error'}
                    </h2>
                    <p className="text-neutral-400">{error}</p>
                </div>
            </div>
        );
    }

    // Build stats array from API data
    const statsData = stats ? [
        {
            id: 1,
            labelEn: 'Active Auctions',
            labelAr: 'المزادات النشطة',
            value: stats.activeAuctions,
            icon: Gavel,
            color: 'red'
        },
        {
            id: 2,
            labelEn: 'Pending Vehicles',
            labelAr: 'المركبات المعلقة',
            value: stats.pendingVehicles,
            icon: Car,
            color: 'amber'
        },
        {
            id: 3,
            labelEn: 'Total Users',
            labelAr: 'إجمالي المستخدمين',
            value: stats.totalUsers,
            icon: Users,
            color: 'blue'
        },
        {
            id: 4,
            labelEn: 'Total Bids',
            labelAr: 'إجمالي المزايدات',
            value: stats.totalBids,
            icon: DollarSign,
            color: 'emerald'
        },
    ] : [];

    const getTimeRemaining = (endTime: string) => {
        const end = new Date(endTime);
        const now = new Date();
        const diff = end.getTime() - now.getTime();

        if (diff <= 0) return { text: language === 'ar' ? 'انتهى' : 'Ended', status: 'ended' };

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        if (hours < 1) return { text: `${minutes}m`, status: 'ending' };
        return { text: `${hours}h ${minutes}m`, status: 'active' };
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white">
                        {language === 'ar' ? 'لوحة التحكم' : 'Admin Dashboard'}
                    </h1>
                    <p className="text-neutral-400 mt-1">
                        {language === 'ar' ? 'نظرة عامة على المنصة' : 'Platform overview and analytics'}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/vehicles"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-orange-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-red-500/25 transition-all"
                    >
                        <Car className="w-4 h-4" />
                        {language === 'ar' ? 'إدارة المركبات' : 'Manage Vehicles'}
                    </Link>
                    <Link
                        href="/admin/users"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-800 text-white font-medium rounded-xl border border-white/10 hover:bg-neutral-700 transition-colors"
                    >
                        <Users className="w-4 h-4" />
                        {language === 'ar' ? 'إدارة المستخدمين' : 'Manage Users'}
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statsData.map((stat) => {
                    const Icon = stat.icon;
                    const colorClasses = {
                        red: 'bg-red-500/10 text-red-400',
                        amber: 'bg-amber-500/10 text-amber-400',
                        blue: 'bg-blue-500/10 text-blue-400',
                        emerald: 'bg-emerald-500/10 text-emerald-400',
                    };
                    return (
                        <div
                            key={stat.id}
                            className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className={`w-10 h-10 rounded-xl ${colorClasses[stat.color as keyof typeof colorClasses]} flex items-center justify-center`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-white">{stat.value.toLocaleString()}</p>
                            <p className="text-sm text-neutral-400 mt-1">
                                {language === 'ar' ? stat.labelAr : stat.labelEn}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Recent Auctions */}
                <div className="lg:col-span-2 bg-neutral-900/50 border border-white/5 rounded-2xl">
                    <div className="flex items-center justify-between p-4 lg:p-6 border-b border-white/5">
                        <h3 className="font-semibold text-white">
                            {language === 'ar' ? 'المزادات النشطة' : 'Active Auctions'}
                        </h3>
                        <Link
                            href="/admin/auctions"
                            className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1"
                        >
                            {language === 'ar' ? 'عرض الكل' : 'View All'}
                            <ArrowRight className={`w-4 h-4 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                        </Link>
                    </div>
                    <div className="divide-y divide-white/5">
                        {recentAuctions.length === 0 ? (
                            <div className="p-6 text-center text-neutral-500">
                                {language === 'ar' ? 'لا توجد مزادات نشطة' : 'No active auctions'}
                            </div>
                        ) : (
                            recentAuctions.map((auction) => {
                                const timeInfo = getTimeRemaining(auction.endTime);
                                return (
                                    <div key={auction.id} className="flex items-center justify-between p-4 lg:px-6 hover:bg-white/5 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-neutral-800 flex items-center justify-center">
                                                <Car className="w-6 h-6 text-neutral-500" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-white">
                                                    {auction.vehicle.make} {auction.vehicle.model} {auction.vehicle.year}
                                                </p>
                                                <p className="text-sm text-neutral-400">
                                                    {auction.bidCount} {language === 'ar' ? 'مزايدات' : 'bids'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-white">
                                                {formatPrice(auction.currentBid, language as 'ar' | 'en')}
                                            </p>
                                            <div className="flex items-center gap-1 text-sm">
                                                <Clock className="w-3 h-3" />
                                                <span className={
                                                    timeInfo.status === 'ending' ? 'text-red-400' :
                                                        timeInfo.status === 'ended' ? 'text-neutral-500' :
                                                            'text-neutral-400'
                                                }>
                                                    {timeInfo.text}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Recent Users */}
                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl">
                    <div className="flex items-center justify-between p-4 lg:p-6 border-b border-white/5">
                        <h3 className="font-semibold text-white">
                            {language === 'ar' ? 'المستخدمون الجدد' : 'New Users'}
                        </h3>
                        <Link
                            href="/admin/users"
                            className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1"
                        >
                            {language === 'ar' ? 'عرض الكل' : 'View All'}
                            <ArrowRight className={`w-4 h-4 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                        </Link>
                    </div>
                    <div className="divide-y divide-white/5">
                        {recentUsers.length === 0 ? (
                            <div className="p-6 text-center text-neutral-500">
                                {language === 'ar' ? 'لا يوجد مستخدمون' : 'No users'}
                            </div>
                        ) : (
                            recentUsers.map((usr) => (
                                <div key={usr.id} className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                                    <div>
                                        <p className="font-medium text-white">{usr.name}</p>
                                        <p className="text-sm text-neutral-500">{usr.email}</p>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded-full ${usr.role === 'admin' ? 'bg-red-500/20 text-red-400' :
                                            usr.role === 'inspector' ? 'bg-blue-500/20 text-blue-400' :
                                                usr.role === 'seller' ? 'bg-emerald-500/20 text-emerald-400' :
                                                    'bg-neutral-500/20 text-neutral-400'
                                        }`}>
                                        {usr.role}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-emerald-400">{stats?.completedAuctions || 0}</p>
                    <p className="text-sm text-emerald-400/70">{language === 'ar' ? 'مزادات مكتملة' : 'Completed Auctions'}</p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-400">{stats?.totalVehicles || 0}</p>
                    <p className="text-sm text-blue-400/70">{language === 'ar' ? 'إجمالي المركبات' : 'Total Vehicles'}</p>
                </div>
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-purple-400">{stats?.activeAuctions || 0}</p>
                    <p className="text-sm text-purple-400/70">{language === 'ar' ? 'مزادات نشطة' : 'Active Auctions'}</p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-amber-400">{stats?.pendingVehicles || 0}</p>
                    <p className="text-sm text-amber-400/70">{language === 'ar' ? 'بانتظار الفحص' : 'Pending Inspection'}</p>
                </div>
            </div>
        </div>
    );
}
