'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import {
    LayoutDashboard,
    Car,
    ClipboardCheck,
    FileText,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    User,
    ChevronDown,
} from 'lucide-react';

interface InspectorLayoutProps {
    children: React.ReactNode;
}

const navItems = [
    {
        href: '/inspector',
        icon: LayoutDashboard,
        labelEn: 'Dashboard',
        labelAr: 'لوحة التحكم',
    },
    {
        href: '/inspector/vehicles',
        icon: Car,
        labelEn: 'Pending Vehicles',
        labelAr: 'المركبات المعلقة',
    },
    {
        href: '/inspector/inspections',
        icon: ClipboardCheck,
        labelEn: 'My Inspections',
        labelAr: 'فحوصاتي',
    },
    {
        href: '/inspector/reports',
        icon: FileText,
        labelEn: 'Reports',
        labelAr: 'التقارير',
    },
    {
        href: '/inspector/settings',
        icon: Settings,
        labelEn: 'Settings',
        labelAr: 'الإعدادات',
    },
];

export default function InspectorLayout({ children }: InspectorLayoutProps) {
    const { language, direction } = useLanguage();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    // Mock inspector data
    const inspector = {
        name: language === 'ar' ? 'أحمد محمد' : 'Ahmed Mohammed',
        role: language === 'ar' ? 'فني فحص' : 'Vehicle Inspector',
        avatar: null,
    };

    return (
        <div className="min-h-screen bg-neutral-950" dir={direction}>
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 ${direction === 'rtl' ? 'right-0' : 'left-0'} z-50 h-full w-64 transform bg-neutral-900 border-${direction === 'rtl' ? 'l' : 'r'} border-white/10 transition-transform duration-300 ease-in-out lg:translate-x-0 ${sidebarOpen
                    ? 'translate-x-0'
                    : direction === 'rtl'
                        ? 'translate-x-full'
                        : '-translate-x-full'
                    }`}
            >
                {/* Logo */}
                <div className="flex items-center justify-between h-16 px-6 border-b border-white/10">
                    <Link href="/inspector" className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                            <ClipboardCheck className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-lg font-semibold text-white">
                            {language === 'ar' ? 'لوحة الفحص' : 'Inspector Panel'}
                        </span>
                    </Link>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden p-2 text-neutral-400 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex items-center gap-3 px-4 py-3 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-colors group"
                            >
                                <Icon className="w-5 h-5 group-hover:text-amber-500 transition-colors" />
                                <span>{language === 'ar' ? item.labelAr : item.labelEn}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Stats */}
                <div className="absolute bottom-20 left-4 right-4 p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-500/30">
                    <p className="text-sm text-amber-400 mb-2">
                        {language === 'ar' ? 'اليوم' : "Today's Progress"}
                    </p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-white">5</span>
                        <span className="text-neutral-400">
                            / 8 {language === 'ar' ? 'فحوصات' : 'inspections'}
                        </span>
                    </div>
                    <div className="mt-3 h-2 bg-neutral-800 rounded-full overflow-hidden">
                        <div className="h-full w-[62%] bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" />
                    </div>
                </div>

                {/* Logout */}
                <div className="absolute bottom-4 left-4 right-4">
                    <button className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <LogOut className="w-5 h-5" />
                        <span>{language === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className={direction === 'rtl' ? 'lg:mr-64' : 'lg:ml-64'}>
                {/* Top header */}
                <header className="sticky top-0 z-30 h-16 bg-neutral-900/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 lg:px-6">
                    {/* Mobile menu button */}
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden p-2 text-neutral-400 hover:text-white transition-colors"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    {/* Page title - will be dynamic */}
                    <h1 className="hidden lg:block text-xl font-semibold text-white">
                        {language === 'ar' ? 'لوحة التحكم' : 'Dashboard'}
                    </h1>

                    {/* Right side */}
                    <div className="flex items-center gap-4">
                        {/* Notifications */}
                        <button className="relative p-2 text-neutral-400 hover:text-white transition-colors">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full" />
                        </button>

                        {/* Profile dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setProfileOpen(!profileOpen)}
                                className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors"
                            >
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                                    <User className="w-4 h-4 text-white" />
                                </div>
                                <div className="hidden sm:block text-left">
                                    <p className="text-sm font-medium text-white">{inspector.name}</p>
                                    <p className="text-xs text-neutral-400">{inspector.role}</p>
                                </div>
                                <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {profileOpen && (
                                <div className={`absolute top-full ${direction === 'rtl' ? 'left-0' : 'right-0'} mt-2 w-48 py-2 bg-neutral-800 border border-white/10 rounded-xl shadow-xl`}>
                                    <Link
                                        href="/inspector/settings"
                                        className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-300 hover:text-white hover:bg-white/5 transition-colors"
                                    >
                                        <Settings className="w-4 h-4" />
                                        {language === 'ar' ? 'الإعدادات' : 'Settings'}
                                    </Link>
                                    <button className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                                        <LogOut className="w-4 h-4" />
                                        {language === 'ar' ? 'تسجيل الخروج' : 'Logout'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 lg:p-6">{children}</main>
            </div>
        </div>
    );
}
