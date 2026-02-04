'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { User, Bell, Shield, Globe, Save, Camera } from 'lucide-react';

export default function InspectorSettingsPage() {
    const { language, setLanguage, direction } = useLanguage();
    const [notifications, setNotifications] = useState({
        newVehicle: true,
        urgent: true,
        reminders: false,
        reports: true,
    });

    return (
        <div className="max-w-3xl space-y-6">
            <h1 className="text-2xl lg:text-3xl font-bold text-white">
                {language === 'ar' ? 'الإعدادات' : 'Settings'}
            </h1>

            {/* Profile section */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-amber-500" />
                    {language === 'ar' ? 'الملف الشخصي' : 'Profile'}
                </h2>

                <div className="flex items-center gap-4 mb-6">
                    <div className="relative">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-2xl font-bold text-white">
                            AM
                        </div>
                        <button className="absolute -bottom-1 -right-1 p-1.5 bg-neutral-800 rounded-full border border-white/10 hover:bg-neutral-700 transition-colors">
                            <Camera className="w-4 h-4 text-neutral-400" />
                        </button>
                    </div>
                    <div>
                        <p className="font-semibold text-white">
                            {language === 'ar' ? 'أحمد محمد' : 'Ahmed Mohammed'}
                        </p>
                        <p className="text-sm text-neutral-400">
                            {language === 'ar' ? 'فني فحص أول' : 'Senior Inspector'}
                        </p>
                    </div>
                </div>

                <div className="grid gap-4">
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1.5">
                            {language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                        </label>
                        <input
                            type="text"
                            defaultValue={language === 'ar' ? 'أحمد محمد' : 'Ahmed Mohammed'}
                            className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1.5">
                            {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                        </label>
                        <input
                            type="email"
                            defaultValue="ahmed.mohammed@example.com"
                            className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1.5">
                            {language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                        </label>
                        <input
                            type="tel"
                            defaultValue="+963 XXX XXX XXX"
                            className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-amber-500/50"
                        />
                    </div>
                </div>
            </div>

            {/* Notifications section */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-amber-500" />
                    {language === 'ar' ? 'الإشعارات' : 'Notifications'}
                </h2>

                <div className="space-y-4">
                    {[
                        {
                            key: 'newVehicle',
                            labelEn: 'New vehicle arrivals',
                            labelAr: 'وصول مركبات جديدة',
                        },
                        {
                            key: 'urgent',
                            labelEn: 'Urgent inspections',
                            labelAr: 'الفحوصات العاجلة',
                        },
                        {
                            key: 'reminders',
                            labelEn: 'Daily reminders',
                            labelAr: 'التذكيرات اليومية',
                        },
                        {
                            key: 'reports',
                            labelEn: 'Weekly reports',
                            labelAr: 'التقارير الأسبوعية',
                        },
                    ].map((item) => (
                        <div key={item.key} className="flex items-center justify-between">
                            <span className="text-neutral-300">
                                {language === 'ar' ? item.labelAr : item.labelEn}
                            </span>
                            <button
                                onClick={() =>
                                    setNotifications((prev) => ({
                                        ...prev,
                                        [item.key]: !prev[item.key as keyof typeof prev],
                                    }))
                                }
                                className={`w-12 h-6 rounded-full transition-colors ${notifications[item.key as keyof typeof notifications]
                                        ? 'bg-amber-500'
                                        : 'bg-neutral-700'
                                    }`}
                            >
                                <div
                                    className={`w-5 h-5 rounded-full bg-white transform transition-transform ${notifications[item.key as keyof typeof notifications]
                                            ? direction === 'rtl'
                                                ? '-translate-x-6'
                                                : 'translate-x-6'
                                            : direction === 'rtl'
                                                ? '-translate-x-0.5'
                                                : 'translate-x-0.5'
                                        }`}
                                />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Language section */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-amber-500" />
                    {language === 'ar' ? 'اللغة' : 'Language'}
                </h2>

                <div className="flex gap-3">
                    <button
                        onClick={() => setLanguage('ar')}
                        className={`flex-1 py-3 rounded-xl font-medium transition-colors ${language === 'ar'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'bg-neutral-800 text-neutral-400 border border-white/10 hover:bg-neutral-700'
                            }`}
                    >
                        العربية
                    </button>
                    <button
                        onClick={() => setLanguage('en')}
                        className={`flex-1 py-3 rounded-xl font-medium transition-colors ${language === 'en'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'bg-neutral-800 text-neutral-400 border border-white/10 hover:bg-neutral-700'
                            }`}
                    >
                        English
                    </button>
                </div>
            </div>

            {/* Security section */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-4 lg:p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-amber-500" />
                    {language === 'ar' ? 'الأمان' : 'Security'}
                </h2>

                <button className="w-full px-4 py-3 bg-neutral-800 border border-white/10 rounded-xl text-neutral-300 hover:bg-neutral-700 transition-colors text-left">
                    {language === 'ar' ? 'تغيير كلمة المرور' : 'Change Password'}
                </button>
            </div>

            {/* Save button */}
            <button className="w-full inline-flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-amber-500/25 transition-all">
                <Save className="w-5 h-5" />
                {language === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
            </button>
        </div>
    );
}
