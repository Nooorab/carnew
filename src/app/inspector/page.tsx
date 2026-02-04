'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import {
    Car,
    ClipboardCheck,
    Clock,
    TrendingUp,
    AlertTriangle,
    CheckCircle2,
    ArrowRight,
    Calendar,
    Loader2,
    ShieldAlert,
} from 'lucide-react';

// Types for API response
interface PendingVehicle {
    id: string;
    make: string;
    model: string;
    year: number;
    vin: string;
    createdAt: string;
    status: string;
}

interface RecentInspection {
    id: string;
    overallScore: number;
    certified: boolean;
    certifiedPlus: boolean;
    createdAt: string;
    vehicle: {
        make: string;
        model: string;
        year: number;
    };
}

export default function InspectorDashboard() {
    const { language, direction } = useLanguage();
    const { user, isLoading: authLoading, isAuthenticated } = useAuth();
    const router = useRouter();

    // Data states
    const [pendingVehicles, setPendingVehicles] = useState<PendingVehicle[]>([]);
    const [recentInspections, setRecentInspections] = useState<RecentInspection[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({ pending: 0, today: 0, thisWeek: 0, issuesFound: 0 });

    // Auth check - inspector or admin only
    useEffect(() => {
        if (!authLoading && (!isAuthenticated || !['inspector', 'admin'].includes(user?.role || ''))) {
            router.push('/auth/login?redirect=/inspector');
        }
    }, [authLoading, isAuthenticated, user, router]);

    // Fetch dashboard data
    useEffect(() => {
        async function fetchData() {
            if (!isAuthenticated || !['inspector', 'admin'].includes(user?.role || '')) return;

            try {
                // Fetch pending vehicles
                const vehiclesRes = await fetch('/api/inspections?status=pending');
                const vehiclesData = await vehiclesRes.json();

                if (vehiclesData.success) {
                    setPendingVehicles(vehiclesData.vehicles || []);
                    setStats(prev => ({ ...prev, pending: vehiclesData.vehicles?.length || 0 }));
                }

                // Fetch recent inspections
                const inspectionsRes = await fetch('/api/inspections?completed=true&limit=5');
                const inspectionsData = await inspectionsRes.json();

                if (inspectionsData.success) {
                    setRecentInspections(inspectionsData.inspections || []);
                    // Calculate stats from inspections
                    const today = new Date().toDateString();
                    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

                    const todayCount = (inspectionsData.inspections || []).filter((i: RecentInspection) =>
                        new Date(i.createdAt).toDateString() === today
                    ).length;

                    const weekCount = (inspectionsData.inspections || []).filter((i: RecentInspection) =>
                        new Date(i.createdAt) >= weekAgo
                    ).length;

                    const issuesCount = (inspectionsData.inspections || []).filter((i: RecentInspection) =>
                        i.overallScore < 80
                    ).length;

                    setStats(prev => ({
                        ...prev,
                        today: todayCount,
                        thisWeek: weekCount,
                        issuesFound: issuesCount
                    }));
                }
            } catch (error) {
                console.error('Failed to fetch inspector data:', error);
            } finally {
                setIsLoading(false);
            }
        }

        if (isAuthenticated && ['inspector', 'admin'].includes(user?.role || '')) {
            fetchData();
        }
    }, [isAuthenticated, user]);

    // Loading state
    if (authLoading || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto mb-4" />
                    <p className="text-neutral-400">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
                </div>
            </div>
        );
    }

    // Auth check
    if (!isAuthenticated || !['inspector', 'admin'].includes(user?.role || '')) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-white mb-2">
                        {language === 'ar' ? 'الوصول مرفوض' : 'Access Denied'}
                    </h2>
                    <p className="text-neutral-400 mb-4">
                        {language === 'ar' ? 'هذه الصفحة للفاحصين فقط' : 'This page is for inspectors only'}
                    </p>
                    <Link href="/dashboard" className="text-amber-400 hover:text-amber-300">
                        {language === 'ar' ? 'العودة للوحة التحكم' : 'Back to Dashboard'}
                    </Link>
                </div>
            </div>
        );
    }

    const getTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor(diffMs / (1000 * 60));

        if (diffHours >= 24) return language === 'ar' ? 'أمس' : 'Yesterday';
        if (diffHours >= 1) return language === 'ar' ? `منذ ${diffHours} ساعة` : `${diffHours}h ago`;
        return language === 'ar' ? `منذ ${diffMins} دقيقة` : `${diffMins}m ago`;
    };

    const statsData = [
        {
            labelEn: 'Pending',
            labelAr: 'معلق',
            value: stats.pending,
            icon: Clock,
            color: 'text-amber-500',
            bgColor: 'bg-amber-500/10',
        },
        {
            labelEn: 'Today',
            labelAr: 'اليوم',
            value: stats.today,
            icon: ClipboardCheck,
            color: 'text-emerald-500',
            bgColor: 'bg-emerald-500/10',
        },
        {
            labelEn: 'This Week',
            labelAr: 'هذا الأسبوع',
            value: stats.thisWeek,
            icon: TrendingUp,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500/10',
        },
        {
            labelEn: 'Issues Found',
            labelAr: 'مشاكل مكتشفة',
            value: stats.issuesFound,
            icon: AlertTriangle,
            color: 'text-red-500',
            bgColor: 'bg-red-500/10',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Welcome section */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white">
                        {language === 'ar' ? `مرحباً، ${user?.name || 'الفاحص'}` : `Welcome back, ${user?.name || 'Inspector'}`}
                    </h1>
                    <p className="text-neutral-400 mt-1">
                        {language === 'ar'
                            ? `لديك ${stats.pending} مركبات في انتظار الفحص`
                            : `You have ${stats.pending} vehicles waiting for inspection`}
                    </p>
                </div>
                <Link
                    href="/inspector/vehicles"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-amber-500/25 transition-all duration-300"
                >
                    <Car className="w-5 h-5" />
                    {language === 'ar' ? 'بدء الفحص' : 'Start Inspection'}
                </Link>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statsData.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={index}
                            className="p-4 lg:p-6 rounded-2xl bg-neutral-900/50 border border-white/5 hover:border-white/10 transition-colors"
                        >
                            <div className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center mb-3`}>
                                <Icon className={`w-5 h-5 ${stat.color}`} />
                            </div>
                            <p className="text-2xl lg:text-3xl font-bold text-white">{stat.value}</p>
                            <p className="text-sm text-neutral-400 mt-1">
                                {language === 'ar' ? stat.labelAr : stat.labelEn}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Main content grid */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Pending Vehicles */}
                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                    <div className="flex items-center justify-between p-4 lg:p-6 border-b border-white/5">
                        <h2 className="text-lg font-semibold text-white">
                            {language === 'ar' ? 'المركبات المعلقة' : 'Pending Vehicles'}
                        </h2>
                        <Link
                            href="/inspector/vehicles"
                            className="text-sm text-amber-500 hover:text-amber-400 flex items-center gap-1"
                        >
                            {language === 'ar' ? 'عرض الكل' : 'View all'}
                            <ArrowRight className={`w-4 h-4 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                        </Link>
                    </div>
                    <div className="divide-y divide-white/5">
                        {pendingVehicles.length === 0 ? (
                            <div className="p-6 text-center text-neutral-500">
                                {language === 'ar' ? 'لا توجد مركبات معلقة' : 'No pending vehicles'}
                            </div>
                        ) : (
                            pendingVehicles.slice(0, 5).map((vehicle) => (
                                <Link
                                    key={vehicle.id}
                                    href={`/inspector/vehicles/${vehicle.id}/inspect`}
                                    className="flex items-center gap-4 p-4 lg:p-6 hover:bg-white/5 transition-colors"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-neutral-800 flex items-center justify-center">
                                        <Car className="w-6 h-6 text-neutral-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-white truncate">
                                            {vehicle.make} {vehicle.model} {vehicle.year}
                                        </p>
                                        <p className="text-sm text-neutral-400 mt-0.5">
                                            VIN: {vehicle.vin.slice(0, 7)}... • {getTimeAgo(vehicle.createdAt)}
                                        </p>
                                    </div>
                                    <ArrowRight className={`w-5 h-5 text-neutral-500 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                                </Link>
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Inspections */}
                <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                    <div className="flex items-center justify-between p-4 lg:p-6 border-b border-white/5">
                        <h2 className="text-lg font-semibold text-white">
                            {language === 'ar' ? 'الفحوصات الأخيرة' : 'Recent Inspections'}
                        </h2>
                        <Link
                            href="/inspector/inspections"
                            className="text-sm text-amber-500 hover:text-amber-400 flex items-center gap-1"
                        >
                            {language === 'ar' ? 'عرض الكل' : 'View all'}
                            <ArrowRight className={`w-4 h-4 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                        </Link>
                    </div>
                    <div className="divide-y divide-white/5">
                        {recentInspections.length === 0 ? (
                            <div className="p-6 text-center text-neutral-500">
                                {language === 'ar' ? 'لا توجد فحوصات سابقة' : 'No recent inspections'}
                            </div>
                        ) : (
                            recentInspections.map((inspection) => {
                                const status = inspection.certified ? 'certified' :
                                    inspection.overallScore >= 80 ? 'approved' : 'issues';
                                return (
                                    <div
                                        key={inspection.id}
                                        className="flex items-center gap-4 p-4 lg:p-6"
                                    >
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${status === 'certified' ? 'bg-emerald-500/10' :
                                                status === 'approved' ? 'bg-blue-500/10' : 'bg-amber-500/10'
                                            }`}>
                                            <CheckCircle2 className={`w-6 h-6 ${status === 'certified' ? 'text-emerald-500' :
                                                    status === 'approved' ? 'text-blue-500' : 'text-amber-500'
                                                }`} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-white truncate">
                                                {inspection.vehicle.make} {inspection.vehicle.model} {inspection.vehicle.year}
                                            </p>
                                            <p className="text-sm text-neutral-400 mt-0.5 flex items-center gap-2">
                                                <Calendar className="w-3.5 h-3.5" />
                                                {getTimeAgo(inspection.createdAt)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-semibold text-white">{inspection.overallScore}%</p>
                                            <p className={`text-xs ${status === 'certified' ? 'text-emerald-400' :
                                                    status === 'approved' ? 'text-blue-400' : 'text-amber-400'
                                                }`}>
                                                {status === 'certified' ? (language === 'ar' ? 'معتمد' : 'Certified') :
                                                    status === 'approved' ? (language === 'ar' ? 'موافق عليه' : 'Approved') :
                                                        (language === 'ar' ? 'مشاكل' : 'Issues')}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Link
                    href="/inspector/vehicles"
                    className="p-4 rounded-xl bg-neutral-900/50 border border-white/5 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all group"
                >
                    <Car className="w-6 h-6 text-amber-500 mb-2" />
                    <p className="font-medium text-white">
                        {language === 'ar' ? 'فحص جديد' : 'New Inspection'}
                    </p>
                    <p className="text-sm text-neutral-400 mt-1">
                        {language === 'ar' ? 'بدء فحص مركبة' : 'Start vehicle inspection'}
                    </p>
                </Link>
                <Link
                    href="/inspector/reports"
                    className="p-4 rounded-xl bg-neutral-900/50 border border-white/5 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all group"
                >
                    <ClipboardCheck className="w-6 h-6 text-blue-500 mb-2" />
                    <p className="font-medium text-white">
                        {language === 'ar' ? 'التقارير' : 'Reports'}
                    </p>
                    <p className="text-sm text-neutral-400 mt-1">
                        {language === 'ar' ? 'عرض التقارير' : 'View inspection reports'}
                    </p>
                </Link>
                <Link
                    href="/inspector/settings"
                    className="p-4 rounded-xl bg-neutral-900/50 border border-white/5 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all"
                >
                    <TrendingUp className="w-6 h-6 text-emerald-500 mb-2" />
                    <p className="font-medium text-white">
                        {language === 'ar' ? 'الإحصائيات' : 'Statistics'}
                    </p>
                    <p className="text-sm text-neutral-400 mt-1">
                        {language === 'ar' ? 'أدائي' : 'My performance'}
                    </p>
                </Link>
                <Link
                    href="/inspector/inspections"
                    className="p-4 rounded-xl bg-neutral-900/50 border border-white/5 hover:border-purple-500/30 hover:bg-purple-500/5 transition-all"
                >
                    <Calendar className="w-6 h-6 text-purple-500 mb-2" />
                    <p className="font-medium text-white">
                        {language === 'ar' ? 'السجل' : 'History'}
                    </p>
                    <p className="text-sm text-neutral-400 mt-1">
                        {language === 'ar' ? 'فحوصاتي السابقة' : 'My past inspections'}
                    </p>
                </Link>
            </div>
        </div>
    );
}
