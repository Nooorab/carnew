'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    Gavel,
    Heart,
    Trophy,
    CreditCard,
    Settings,
    LogOut,
    TrendingUp,
    ArrowRight,
    ArrowLeft,
    Package,
    Loader2,
    Shield,
    Wrench,
    ShoppingBag,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { cn, formatPrice } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';

// Sidebar Component
function DashboardSidebar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) {
    const { t, language } = useLanguage();
    const { user, logout } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    const menuItems = [
        { id: 'overview', icon: LayoutDashboard, label: t('dashboard.overview') },
        { id: 'bids', icon: Gavel, label: t('dashboard.activeBids') },
        { id: 'won', icon: Trophy, label: t('dashboard.wonAuctions') },
        { id: 'watchlist', icon: Heart, label: t('dashboard.watchlist') },
        { id: 'transactions', icon: CreditCard, label: t('dashboard.transactions') },
        { id: 'settings', icon: Settings, label: t('common.settings') },
    ];

    // Role-specific quick links
    const roleLinks = {
        admin: { href: '/admin', icon: Shield, label: language === 'ar' ? 'لوحة المسؤول' : 'Admin Panel' },
        inspector: { href: '/inspector', icon: Wrench, label: language === 'ar' ? 'لوحة الفاحص' : 'Inspector Panel' },
        seller: { href: '/seller', icon: ShoppingBag, label: language === 'ar' ? 'بوابة البائع' : 'Seller Portal' },
    };

    const roleLink = user?.role && user.role !== 'user' ? roleLinks[user.role as keyof typeof roleLinks] : null;

    return (
        <aside className="w-64 bg-white border-e border-gray-100 min-h-[calc(100vh-80px)]">
            <div className="p-6">
                {/* User Info */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-lg">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                        <div className="font-semibold text-gray-900">
                            {user?.name || 'User'}
                        </div>
                        <div className="text-sm text-gray-500">{user?.email}</div>
                        {user?.role && user.role !== 'user' && (
                            <span className="inline-block text-xs px-2 py-0.5 bg-primary-100 text-primary-700 rounded-full mt-1 capitalize">
                                {user.role}
                            </span>
                        )}
                    </div>
                </div>

                {/* Role Quick Link */}
                {roleLink && (
                    <Link
                        href={roleLink.href}
                        className="flex items-center gap-3 px-4 py-3 mb-4 rounded-lg bg-primary-50 text-primary-600 font-medium hover:bg-primary-100 transition-all"
                    >
                        <roleLink.icon className="w-5 h-5" />
                        {roleLink.label}
                    </Link>
                )}

                {/* Menu */}
                <nav className="space-y-1">
                    {menuItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all",
                                activeTab === item.id
                                    ? "bg-primary-50 text-primary-600"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </button>
                    ))}
                </nav>

                {/* Logout */}
                <div className="mt-8 pt-8 border-t border-gray-100">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
                    >
                        <LogOut className="w-5 h-5" />
                        {t('common.logout')}
                    </button>
                </div>
            </div>
        </aside>
    );
}

// Overview Tab
function OverviewTab() {
    const { t, language, direction } = useLanguage();
    const { user } = useAuth();
    const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;
    const [stats, setStats] = useState({ activeBids: 0, wonAuctions: 0, watchlist: 0 });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const response = await fetch('/api/user/stats');
                const data = await response.json();
                if (data.success) {
                    setStats({
                        activeBids: data.stats.activeBids,
                        wonAuctions: data.stats.wonAuctions,
                        watchlist: data.stats.watchlist,
                    });
                }
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchStats();
    }, []);

    const statItems = [
        { label: t('dashboard.activeBids'), value: stats.activeBids, icon: Gavel, color: 'primary' },
        { label: t('dashboard.wonAuctions'), value: stats.wonAuctions, icon: Trophy, color: 'success' },
        { label: t('dashboard.watchlist'), value: stats.watchlist, icon: Heart, color: 'accent' },
    ];

    return (
        <div className="space-y-8">
            {/* Welcome */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {language === 'ar'
                        ? `مرحباً، ${user?.name?.split(' ')[0] || 'المستخدم'}!`
                        : `Welcome, ${user?.name?.split(' ')[0] || 'User'}!`}
                </h1>
                <p className="text-gray-500">
                    {language === 'ar' ? 'إليك نظرة عامة على نشاطك' : "Here's an overview of your activity"}
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {statItems.map(stat => (
                    <div key={stat.label} className="card p-6">
                        <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center mb-4",
                            stat.color === 'primary' && "bg-primary-100 text-primary-600",
                            stat.color === 'success' && "bg-green-100 text-green-600",
                            stat.color === 'accent' && "bg-accent-100 text-accent-600"
                        )}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
                        <div className="text-sm text-gray-500">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="card p-6">
                <h2 className="font-semibold text-lg mb-4">
                    {language === 'ar' ? 'إجراءات سريعة' : 'Quick Actions'}
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Link href="/auctions" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                        <Gavel className="w-8 h-8 text-primary-600" />
                        <span className="text-sm font-medium text-gray-900">
                            {language === 'ar' ? 'تصفح المزادات' : 'Browse Auctions'}
                        </span>
                    </Link>
                    <Link href="/vehicles" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                        <Package className="w-8 h-8 text-primary-600" />
                        <span className="text-sm font-medium text-gray-900">
                            {language === 'ar' ? 'جميع المركبات' : 'All Vehicles'}
                        </span>
                    </Link>
                    <button onClick={() => { }} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                        <Heart className="w-8 h-8 text-red-500" />
                        <span className="text-sm font-medium text-gray-900">
                            {language === 'ar' ? 'المفضلة' : 'Watchlist'}
                        </span>
                    </button>
                    <button onClick={() => { }} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                        <Settings className="w-8 h-8 text-gray-500" />
                        <span className="text-sm font-medium text-gray-900">
                            {language === 'ar' ? 'الإعدادات' : 'Settings'}
                        </span>
                    </button>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-lg">
                        {language === 'ar' ? 'النشاط الأخير' : 'Recent Activity'}
                    </h2>
                    <button className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:text-primary-700">
                        {t('common.viewAll')}
                        <Arrow className="w-4 h-4" />
                    </button>
                </div>
                <div className="text-center py-8 text-gray-500">
                    {language === 'ar' ? 'لا يوجد نشاط بعد' : 'No activity yet'}
                </div>
            </div>
        </div>
    );
}

// Active Bids Tab
interface BidData {
    id: string;
    amount: number;
    status: 'winning' | 'outbid' | 'won' | 'lost' | 'active';
    createdAt: string;
    auction: {
        id: string;
        currentBid: number;
        endTime: string;
        status: string;
    };
    vehicle: {
        id: string;
        make: string;
        model: string;
        year: number;
        image: string | null;
    };
}

function ActiveBidsTab() {
    const { t, language, direction } = useLanguage();
    const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;
    const [bids, setBids] = useState<BidData[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchBids() {
            try {
                const response = await fetch('/api/user/bids?status=active');
                const data = await response.json();
                if (data.success) {
                    setBids(data.bids);
                }
            } catch (error) {
                console.error('Failed to fetch bids:', error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchBids();
    }, []);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'winning': return 'bg-green-100 text-green-700';
            case 'outbid': return 'bg-red-100 text-red-700';
            case 'won': return 'bg-primary-100 text-primary-700';
            case 'lost': return 'bg-gray-100 text-gray-700';
            default: return 'bg-blue-100 text-blue-700';
        }
    };

    const getStatusLabel = (status: string) => {
        const labels: Record<string, { en: string; ar: string }> = {
            winning: { en: 'Winning', ar: 'رابح' },
            outbid: { en: 'Outbid', ar: 'تم التفوق عليك' },
            won: { en: 'Won', ar: 'فزت' },
            lost: { en: 'Lost', ar: 'خسرت' },
            active: { en: 'Active', ar: 'نشط' },
        };
        return language === 'ar' ? labels[status]?.ar : labels[status]?.en;
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">{t('dashboard.activeBids')}</h1>

            {bids.length === 0 ? (
                <div className="card p-12 text-center">
                    <Gavel className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('dashboard.noBids')}</h3>
                    <p className="text-gray-500 mb-6">
                        {language === 'ar' ? 'لم تقم بأي مزايدات بعد' : "You haven't placed any bids yet"}
                    </p>
                    <Link href="/auctions" className="btn btn-primary">
                        {t('hero.exploreButton')}
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bids.map((bid) => (
                        <div key={bid.id} className="card p-4 hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-4">
                                {/* Vehicle Image */}
                                <div className="w-20 h-20 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                                    {bid.vehicle.image ? (
                                        <img src={bid.vehicle.image} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Package className="w-8 h-8 text-gray-400" />
                                        </div>
                                    )}
                                </div>

                                {/* Vehicle Info */}
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-900 truncate">
                                        {bid.vehicle.make} {bid.vehicle.model} {bid.vehicle.year}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        {language === 'ar' ? 'مزايدتك:' : 'Your bid:'}{' '}
                                        <span className="font-medium text-gray-900">
                                            {bid.amount.toLocaleString()} SYP
                                        </span>
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        {language === 'ar' ? 'السعر الحالي:' : 'Current:'}{' '}
                                        <span className="font-medium">
                                            {bid.auction.currentBid.toLocaleString()} SYP
                                        </span>
                                    </p>
                                </div>

                                {/* Status Badge */}
                                <div className="text-right">
                                    <span className={cn(
                                        "inline-block px-3 py-1 rounded-full text-xs font-medium",
                                        getStatusColor(bid.status)
                                    )}>
                                        {getStatusLabel(bid.status)}
                                    </span>
                                </div>

                                {/* View Button */}
                                <Link
                                    href={`/auctions/${bid.auction.id}`}
                                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    <Arrow className="w-5 h-5 text-gray-400" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Main Dashboard Page
export default function DashboardPage() {
    const { t, language } = useLanguage();
    const { user, isLoading, isAuthenticated } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('overview');

    // Redirect if not authenticated
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/auth/login');
        }
    }, [isLoading, isAuthenticated, router]);

    // Show loading while checking auth
    if (isLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
                    <p className="text-gray-500">
                        {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
                    </p>
                </div>
            </div>
        );
    }

    const renderContent = () => {
        switch (activeTab) {
            case 'overview':
                return <OverviewTab />;
            case 'bids':
                return <ActiveBidsTab />;
            default:
                return (
                    <div className="card p-12 text-center">
                        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            {language === 'ar' ? 'قريباً' : 'Coming Soon'}
                        </h3>
                        <p className="text-gray-500">
                            {language === 'ar' ? 'هذا القسم قيد التطوير' : 'This section is under development'}
                        </p>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <DashboardSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Main Content */}
            <div className="flex-1 p-8">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    {renderContent()}
                </motion.div>
            </div>
        </div>
    );
}
