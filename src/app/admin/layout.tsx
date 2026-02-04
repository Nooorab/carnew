'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import {
    LayoutDashboard,
    Car,
    Gavel,
    Users,
    Building2,
    Settings,
    BarChart3,
    FileText,
    Bell,
    Menu,
    X,
    ChevronDown,
    Shield,
} from 'lucide-react';

const navItems = [
    { href: '/admin', icon: LayoutDashboard, labelEn: 'Dashboard', labelAr: 'لوحة التحكم' },
    { href: '/admin/vehicles', icon: Car, labelEn: 'Vehicles', labelAr: 'المركبات' },
    { href: '/admin/auctions', icon: Gavel, labelEn: 'Auctions', labelAr: 'المزادات' },
    { href: '/admin/users', icon: Users, labelEn: 'Users', labelAr: 'المستخدمين' },
    { href: '/admin/fleet', icon: Building2, labelEn: 'Fleet Companies', labelAr: 'شركات الأسطول' },
    { href: '/admin/reports', icon: BarChart3, labelEn: 'Reports', labelAr: 'التقارير' },
    { href: '/admin/content', icon: FileText, labelEn: 'Content', labelAr: 'المحتوى' },
    { href: '/admin/settings', icon: Settings, labelEn: 'Settings', labelAr: 'الإعدادات' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { language, direction } = useLanguage();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className={`min-h-screen bg-neutral-950 ${direction === 'rtl' ? 'rtl' : 'ltr'}`}>
            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 ${direction === 'rtl' ? 'right-0' : 'left-0'
                    } z-50 h-full w-64 bg-neutral-900 border-${direction === 'rtl' ? 'l' : 'r'
                    } border-white/5 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : direction === 'rtl' ? 'translate-x-full' : '-translate-x-full'
                    }`}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-white/5">
                    <Link href="/admin" className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center">
                            <Shield className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-lg font-bold text-white">
                            {language === 'ar' ? 'لوحة الإدارة' : 'Admin Panel'}
                        </span>
                    </Link>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-neutral-400 hover:text-white"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${isActive
                                    ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">
                                    {language === 'ar' ? item.labelAr : item.labelEn}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Admin info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5">
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-neutral-800/50">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center text-white font-bold">
                            A
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium text-white truncate">Admin User</p>
                            <p className="text-xs text-neutral-500 truncate">admin@platform.com</p>
                        </div>
                        <ChevronDown className="w-4 h-4 text-neutral-500" />
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className={direction === 'rtl' ? 'lg:mr-64' : 'lg:ml-64'}>
                {/* Top bar */}
                <header className="sticky top-0 z-30 h-16 bg-neutral-900/95 backdrop-blur-xl border-b border-white/5">
                    <div className="h-full px-4 lg:px-6 flex items-center justify-between">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 text-neutral-400 hover:text-white"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <div className="flex items-center gap-4">
                            <button className="relative p-2 text-neutral-400 hover:text-white transition-colors">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 lg:p-6">{children}</main>
            </div>
        </div>
    );
}
