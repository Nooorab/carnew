'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import {
    LayoutDashboard,
    Car,
    PlusCircle,
    FileText,
    Wallet,
    Settings,
    Menu,
    X,
    ChevronDown,
    Truck,
} from 'lucide-react';

const navItems = [
    { href: '/seller', icon: LayoutDashboard, labelEn: 'Dashboard', labelAr: 'لوحة التحكم' },
    { href: '/seller/vehicles', icon: Car, labelEn: 'My Vehicles', labelAr: 'مركباتي' },
    { href: '/seller/submit', icon: PlusCircle, labelEn: 'Submit Vehicle', labelAr: 'تقديم مركبة' },
    { href: '/seller/valuations', icon: FileText, labelEn: 'Valuations', labelAr: 'التقييمات' },
    { href: '/seller/earnings', icon: Wallet, labelEn: 'Earnings', labelAr: 'الأرباح' },
    { href: '/seller/settings', icon: Settings, labelEn: 'Settings', labelAr: 'الإعدادات' },
];

export default function SellerLayout({ children }: { children: React.ReactNode }) {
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
                    <Link href="/seller" className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                            <Truck className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-lg font-bold text-white">
                            {language === 'ar' ? 'بوابة البائع' : 'Seller Portal'}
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
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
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

                {/* Seller info */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5">
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-neutral-800/50">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold">
                            S
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium text-white truncate">Seller Name</p>
                            <p className="text-xs text-neutral-500 truncate">seller@example.com</p>
                        </div>
                        <ChevronDown className="w-4 h-4 text-neutral-500" />
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className={`lg:${direction === 'rtl' ? 'mr-64' : 'ml-64'}`}>
                {/* Top bar */}
                <header className="sticky top-0 z-30 h-16 bg-neutral-900/95 backdrop-blur-xl border-b border-white/5">
                    <div className="h-full px-4 lg:px-6 flex items-center justify-between">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 text-neutral-400 hover:text-white"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <Link
                            href="/seller/submit"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                        >
                            <PlusCircle className="w-4 h-4" />
                            {language === 'ar' ? 'بيع مركبة' : 'Sell Vehicle'}
                        </Link>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 lg:p-6">{children}</main>
            </div>
        </div>
    );
}
