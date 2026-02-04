'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Menu,
    X,
    Search,
    Car,
    Gavel,
    HelpCircle,
    LogIn
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export function Header() {
    const { t, language, toggleLanguage } = useLanguage();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const navItems = [
        { href: '/vehicles', label: t('navigation.vehicles'), icon: Car },
        { href: '/auctions', label: t('navigation.auctions'), icon: Gavel },
        { href: '/how-it-works', label: t('navigation.howItWorks'), icon: HelpCircle },
    ];

    return (
        <header className="sticky top-0 z-50 glass border-b border-white/10">
            <div className="container-app">
                <div className="flex items-center justify-between h-16 lg:h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
                            <Gavel className="w-5 h-5 text-white" />
                        </div>
                        <div className="hidden sm:block">
                            <span className="font-bold text-lg text-foreground group-hover:text-primary-600 transition-colors">
                                {t('common.siteName')}
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-1">
                        {navItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-all"
                            >
                                <item.icon className="w-4 h-4" />
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2">
                        {/* Search Button */}
                        <button
                            onClick={() => setIsSearchOpen(true)}
                            className="p-2.5 rounded-lg text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-all"
                            aria-label={t('common.search')}
                        >
                            <Search className="w-5 h-5" />
                        </button>

                        {/* Language Toggle */}
                        <button
                            onClick={toggleLanguage}
                            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-all"
                        >
                            <span className="text-base">{language === 'ar' ? '🇬🇧' : '🇸🇾'}</span>
                            <span>{t('common.switchLanguage')}</span>
                        </button>

                        {/* Sell Your Car Button */}
                        <Link
                            href="/sell"
                            className="hidden md:flex btn btn-accent"
                        >
                            {t('navigation.sellYourCar')}
                        </Link>

                        {/* Login Button */}
                        <Link
                            href="/auth/login"
                            className="hidden sm:flex btn btn-primary"
                        >
                            <LogIn className="w-4 h-4" />
                            {t('common.login')}
                        </Link>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="lg:hidden p-2.5 rounded-lg text-gray-600 hover:text-primary-600 hover:bg-primary-50 transition-all"
                            aria-label="Menu"
                        >
                            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden border-t border-gray-100 bg-white"
                    >
                        <div className="container-app py-4 space-y-2">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-all"
                                >
                                    <item.icon className="w-5 h-5" />
                                    {item.label}
                                </Link>
                            ))}

                            <hr className="my-3 border-gray-100" />

                            <div className="flex gap-2">
                                <Link
                                    href="/sell"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex-1 btn btn-accent justify-center"
                                >
                                    {t('navigation.sellYourCar')}
                                </Link>
                                <Link
                                    href="/auth/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex-1 btn btn-primary justify-center"
                                >
                                    {t('common.login')}
                                </Link>
                            </div>

                            <button
                                onClick={() => {
                                    toggleLanguage();
                                    setIsMobileMenuOpen(false);
                                }}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50 transition-all"
                            >
                                <span className="text-lg">{language === 'ar' ? '🇬🇧' : '🇸🇾'}</span>
                                <span>{t('common.switchLanguage')}</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Search Modal */}
            <AnimatePresence>
                {isSearchOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
                        onClick={() => setIsSearchOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="container-app pt-20"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="bg-white rounded-2xl shadow-xl p-4 max-w-2xl mx-auto">
                                <div className="flex items-center gap-3">
                                    <Search className="w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder={t('common.searchPlaceholder')}
                                        className="flex-1 bg-transparent text-lg outline-none"
                                        autoFocus
                                    />
                                    <button
                                        onClick={() => setIsSearchOpen(false)}
                                        className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                                    >
                                        <X className="w-5 h-5 text-gray-500" />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
