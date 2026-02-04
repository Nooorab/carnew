'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { Shield, Clock, FileCheck, Phone, AlertTriangle } from 'lucide-react';

interface InsuranceInfoProps {
    certified: boolean;
    vehicleAge: number; // in years
    mileage: number;
}

export function InsuranceInfo({ certified, vehicleAge, mileage }: InsuranceInfoProps) {
    const { language } = useLanguage();

    // Free insurance for 7 days on certified vehicles
    const eligibleForFreeInsurance = certified && vehicleAge <= 8 && mileage < 120000;

    return (
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                    <p className="font-medium text-white">
                        {language === 'ar' ? 'تأمين المركبة' : 'Kvdbil Försäkring'}
                    </p>
                    {eligibleForFreeInsurance && (
                        <p className="text-sm text-purple-400">
                            {language === 'ar' ? '7 أيام مجاناً!' : '7 dagar gratis!'}
                        </p>
                    )}
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-neutral-300">
                        {language === 'ar'
                            ? 'تغطية تأمينية من لحظة الشراء'
                            : 'Försäkringsskydd från köptillfället'}
                    </p>
                </div>
                <div className="flex items-start gap-2">
                    <FileCheck className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-neutral-300">
                        {language === 'ar'
                            ? 'يشمل المحرك، ناقل الحركة، المكابح، الإلكترونيات'
                            : 'Inkluderar motor, växellåda, bromsar, elektronik'}
                    </p>
                </div>
            </div>

            <div className="mt-4 pt-3 border-t border-purple-500/20">
                <p className="text-xs text-neutral-400">
                    {language === 'ar' ? 'ابتداءً من' : 'Från'}{' '}
                    <span className="text-purple-400 font-medium">249 kr/mån</span>
                </p>
            </div>
        </div>
    );
}

export function WarrantyInfo() {
    const { language } = useLanguage();

    return (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                    <p className="font-medium text-white">
                        {language === 'ar' ? 'ضمان السيارة الآمن' : 'Trygg bilgaranti'}
                    </p>
                </div>
            </div>

            <p className="text-sm text-neutral-300 mb-3">
                {language === 'ar'
                    ? 'حماية إضافية ضد الأعطال غير المتوقعة. يغطي الإصلاحات المكلفة ويمنحك راحة البال.'
                    : 'Extra skydd mot oväntade fel. Täcker dyra reparationer och ger dig trygghet.'}
            </p>

            <button className="w-full py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-medium rounded-lg transition-colors">
                {language === 'ar' ? 'معرفة المزيد' : 'Läs mer'}
            </button>
        </div>
    );
}

export function ReclamationInfo() {
    const { language } = useLanguage();

    return (
        <div className="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl">
            <AlertTriangle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
                <p className="font-medium text-blue-400 mb-1">
                    {language === 'ar' ? 'حقوق المستهلك' : 'Konsumentskydd'}
                </p>
                <p className="text-sm text-neutral-300">
                    {language === 'ar'
                        ? 'كمشتري خاص، أنت محمي بقانون حماية المستهلك. يمكنك تقديم شكوى للعيوب المخفية خلال 3 سنوات.'
                        : 'Som privatköpare är du skyddad av konsumentköplagen. Du kan reklamera dolda fel i upp till 3 år.'}
                </p>
                <button className="mt-2 text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {language === 'ar' ? 'تواصل معنا' : 'Kontakta oss'}
                </button>
            </div>
        </div>
    );
}
