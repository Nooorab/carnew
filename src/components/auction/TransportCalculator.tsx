'use client';

import React, { useState, useMemo } from 'react';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/utils';
import { Truck, MapPin, Home, Building2, ChevronDown, Clock } from 'lucide-react';

interface TransportCalculatorProps {
    vehicleLocation: string;
}

// Mock transport zones with pricing (for Syria)
const transportZones = [
    { city: 'Damascus', cityAr: 'دمشق', baseCost: 0, deliveryDays: 0 },
    { city: 'Aleppo', cityAr: 'حلب', baseCost: 150000, deliveryDays: 2 },
    { city: 'Homs', cityAr: 'حمص', baseCost: 100000, deliveryDays: 1 },
    { city: 'Latakia', cityAr: 'اللاذقية', baseCost: 120000, deliveryDays: 2 },
    { city: 'Tartus', cityAr: 'طرطوس', baseCost: 130000, deliveryDays: 2 },
    { city: 'Hama', cityAr: 'حماة', baseCost: 90000, deliveryDays: 1 },
    { city: 'Deir ez-Zor', cityAr: 'دير الزور', baseCost: 200000, deliveryDays: 3 },
    { city: 'Raqqa', cityAr: 'الرقة', baseCost: 180000, deliveryDays: 3 },
    { city: 'Idlib', cityAr: 'إدلب', baseCost: 160000, deliveryDays: 2 },
    { city: 'Daraa', cityAr: 'درعا', baseCost: 80000, deliveryDays: 1 },
];

const HOME_DELIVERY_EXTRA = 50000;

export function TransportCalculator({ vehicleLocation }: TransportCalculatorProps) {
    const { language } = useLanguage();
    const [selectedCity, setSelectedCity] = useState('');
    const [deliveryType, setDeliveryType] = useState<'facility' | 'home'>('facility');
    const [isExpanded, setIsExpanded] = useState(false);

    const selectedZone = useMemo(() => {
        return transportZones.find((z) => z.city === selectedCity);
    }, [selectedCity]);

    const totalCost = useMemo(() => {
        if (!selectedZone) return 0;
        const base = selectedZone.baseCost;
        return deliveryType === 'home' ? base + HOME_DELIVERY_EXTRA : base;
    }, [selectedZone, deliveryType]);

    return (
        <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                        <Truck className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-sm text-neutral-400">
                            {language === 'ar' ? 'توصيل المركبة' : 'Transportera bilen'}
                        </p>
                        <p className="font-medium text-white">
                            {language === 'ar' ? 'احسب تكلفة التوصيل' : 'Beräkna fraktkostnad'}
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-2 text-neutral-400 hover:text-white transition-colors"
                >
                    <ChevronDown className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
            </div>

            {/* Current location badge */}
            <div className="px-4 pb-4">
                <div className="flex items-center gap-2 text-sm text-emerald-400">
                    <MapPin className="w-4 h-4" />
                    <span>
                        {language === 'ar' ? 'الموقع الحالي:' : 'Nuvarande plats:'} {vehicleLocation}
                    </span>
                </div>
            </div>

            {/* Expanded calculator */}
            {isExpanded && (
                <div className="p-4 pt-0 space-y-4 border-t border-emerald-500/20">
                    {/* City selector */}
                    <div>
                        <label className="block text-sm text-neutral-400 mb-2">
                            {language === 'ar' ? 'اختر مدينتك' : 'Välj din stad'}
                        </label>
                        <select
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                        >
                            <option value="">{language === 'ar' ? 'اختر المدينة...' : 'Välj stad...'}</option>
                            {transportZones.map((zone) => (
                                <option key={zone.city} value={zone.city}>
                                    {language === 'ar' ? zone.cityAr : zone.city}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Delivery type */}
                    <div className="space-y-2">
                        <p className="text-sm text-neutral-400">
                            {language === 'ar' ? 'نوع التوصيل' : 'Leveranstyp'}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => setDeliveryType('facility')}
                                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-colors ${deliveryType === 'facility'
                                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                                        : 'bg-neutral-800/50 border-white/10 text-neutral-400 hover:text-white'
                                    }`}
                            >
                                <Building2 className="w-5 h-5" />
                                <span className="text-sm font-medium">
                                    {language === 'ar' ? 'إلى فرعنا' : 'Till anläggning'}
                                </span>
                            </button>
                            <button
                                onClick={() => setDeliveryType('home')}
                                className={`flex items-center justify-center gap-2 p-3 rounded-xl border transition-colors ${deliveryType === 'home'
                                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                                        : 'bg-neutral-800/50 border-white/10 text-neutral-400 hover:text-white'
                                    }`}
                            >
                                <Home className="w-5 h-5" />
                                <span className="text-sm font-medium">
                                    {language === 'ar' ? 'توصيل للمنزل' : 'Hemleverans'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Result */}
                    {selectedZone && (
                        <div className="bg-neutral-800/50 rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-neutral-400">
                                    {language === 'ar' ? 'تكلفة التوصيل' : 'Fraktkostnad'}
                                </span>
                                <span className="text-lg font-bold text-emerald-400">
                                    {totalCost === 0
                                        ? (language === 'ar' ? 'مجاني' : 'Gratis')
                                        : formatPrice(totalCost, language as 'ar' | 'en')}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-neutral-400">
                                <Clock className="w-4 h-4" />
                                <span>
                                    {language === 'ar'
                                        ? `الوقت المتوقع: ${selectedZone.deliveryDays} أيام`
                                        : `Beräknad leveranstid: ${selectedZone.deliveryDays} dagar`}
                                </span>
                            </div>
                            {deliveryType === 'home' && (
                                <p className="text-xs text-neutral-500">
                                    {language === 'ar'
                                        ? `يشمل رسوم التوصيل للمنزل: ${HOME_DELIVERY_EXTRA.toLocaleString()} ل.س`
                                        : `Inkluderar hemleveransavgift: ${HOME_DELIVERY_EXTRA.toLocaleString()} SYP`}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Pickup option */}
                    <div className="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                        <MapPin className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm text-blue-300">
                                {language === 'ar'
                                    ? 'أو استلم المركبة مجاناً من فرعنا في دمشق'
                                    : 'Eller hämta bilen gratis på vår anläggning i Damascus'}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
