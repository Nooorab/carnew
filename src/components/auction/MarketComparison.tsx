'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/utils';
import { TrendingDown, BarChart3, Shield, Leaf } from 'lucide-react';

interface MarketComparisonProps {
    currentBid: number;
    marketPrice: number;
    certified?: boolean;
    certifiedPlus?: boolean;
    isEcoCar?: boolean;
}

export function MarketComparison({
    currentBid,
    marketPrice,
    certified = false,
    certifiedPlus = false,
    isEcoCar = false,
}: MarketComparisonProps) {
    const { language } = useLanguage();
    const savings = marketPrice - currentBid;
    const savingsPercent = Math.round((savings / marketPrice) * 100);

    return (
        <div className="space-y-3">
            {/* Savings comparison */}
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-amber-400" />
                        <span className="text-sm text-neutral-400">
                            {language === 'ar' ? 'سعر التاجر' : 'Pris i bilhandeln'}
                        </span>
                    </div>
                    <span className="text-neutral-300 line-through">
                        {formatPrice(marketPrice, language as 'ar' | 'en')}
                    </span>
                </div>
                {savings > 0 && (
                    <div className="flex items-center gap-2 text-emerald-400">
                        <TrendingDown className="w-5 h-5" />
                        <span className="font-bold">
                            {language === 'ar'
                                ? `وفر ${savingsPercent}% (${formatPrice(savings, 'ar')})`
                                : `Spara ${savingsPercent}% (${formatPrice(savings, 'en')})`}
                        </span>
                    </div>
                )}
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2">
                {certified && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full">
                        <Shield className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm font-medium text-emerald-400">
                            {certifiedPlus
                                ? (language === 'ar' ? 'معتمد بلس' : 'Certifierad Plus')
                                : (language === 'ar' ? 'معتمد' : 'Certifierad')}
                        </span>
                    </div>
                )}

                {isEcoCar && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-full">
                        <Leaf className="w-4 h-4 text-green-400" />
                        <span className="text-sm font-medium text-green-400">
                            {language === 'ar' ? 'سيارة صديقة للبيئة' : 'Miljöbil'}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
