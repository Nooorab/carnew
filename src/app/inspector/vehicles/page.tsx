'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { Car, Clock, MapPin, ArrowRight, AlertCircle } from 'lucide-react';

// Mock pending vehicles data
const pendingVehicles = [
    {
        id: 'v1',
        make: 'Toyota',
        model: 'Camry',
        year: 2021,
        vin: 'JTDKN3DU5A0123456',
        mileage: 45000,
        arrivalTime: '2024-12-27T10:30:00',
        location: 'Bay 1',
        priority: 'normal',
        seller: 'Private',
        fuelType: 'Hybrid',
        transmission: 'Automatic',
    },
    {
        id: 'v2',
        make: 'BMW',
        model: 'X5 xDrive40i',
        year: 2022,
        vin: 'WBAJB9C51LB123456',
        mileage: 28000,
        arrivalTime: '2024-12-27T11:45:00',
        location: 'Bay 3',
        priority: 'high',
        seller: 'Fleet',
        fuelType: 'Petrol',
        transmission: 'Automatic',
    },
    {
        id: 'v3',
        make: 'Mercedes-Benz',
        model: 'C 300',
        year: 2020,
        vin: 'WDDWF4KB5LR123456',
        mileage: 62000,
        arrivalTime: '2024-12-27T08:15:00',
        location: 'Bay 2',
        priority: 'normal',
        seller: 'Private',
        fuelType: 'Petrol',
        transmission: 'Automatic',
    },
    {
        id: 'v4',
        make: 'Tesla',
        model: 'Model 3 Long Range',
        year: 2023,
        vin: '5YJ3E1EA1NF123456',
        mileage: 15000,
        arrivalTime: '2024-12-27T09:00:00',
        location: 'Bay 4',
        priority: 'high',
        seller: 'Fleet',
        fuelType: 'Electric',
        transmission: 'Automatic',
    },
    {
        id: 'v5',
        make: 'Volvo',
        model: 'XC90 T8',
        year: 2021,
        vin: 'YV4A22PK5M1123456',
        mileage: 38000,
        arrivalTime: '2024-12-27T07:30:00',
        location: 'Bay 5',
        priority: 'normal',
        seller: 'Private',
        fuelType: 'Plug-in Hybrid',
        transmission: 'Automatic',
    },
];

function getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffHours > 24) {
        return `${Math.floor(diffHours / 24)} days ago`;
    } else if (diffHours > 0) {
        return `${diffHours} hours ago`;
    } else {
        return `${diffMins} minutes ago`;
    }
}

export default function PendingVehiclesPage() {
    const { language, direction } = useLanguage();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white">
                        {language === 'ar' ? 'المركبات المعلقة' : 'Pending Vehicles'}
                    </h1>
                    <p className="text-neutral-400 mt-1">
                        {language === 'ar'
                            ? `${pendingVehicles.length} مركبات في انتظار الفحص`
                            : `${pendingVehicles.length} vehicles waiting for inspection`}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                <button className="px-4 py-2 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-lg font-medium">
                    {language === 'ar' ? 'الكل' : 'All'} ({pendingVehicles.length})
                </button>
                <button className="px-4 py-2 bg-neutral-800/50 text-neutral-400 border border-white/10 rounded-lg font-medium hover:bg-neutral-800 transition-colors">
                    {language === 'ar' ? 'عاجل' : 'Urgent'} (2)
                </button>
                <button className="px-4 py-2 bg-neutral-800/50 text-neutral-400 border border-white/10 rounded-lg font-medium hover:bg-neutral-800 transition-colors">
                    {language === 'ar' ? 'خاص' : 'Private'} (3)
                </button>
                <button className="px-4 py-2 bg-neutral-800/50 text-neutral-400 border border-white/10 rounded-lg font-medium hover:bg-neutral-800 transition-colors">
                    {language === 'ar' ? 'أسطول' : 'Fleet'} (2)
                </button>
            </div>

            {/* Vehicle list */}
            <div className="space-y-4">
                {pendingVehicles.map((vehicle) => (
                    <div
                        key={vehicle.id}
                        className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors"
                    >
                        <div className="p-4 lg:p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                                {/* Vehicle image placeholder */}
                                <div className="w-full lg:w-48 h-32 lg:h-28 rounded-xl bg-neutral-800 flex items-center justify-center flex-shrink-0">
                                    <Car className="w-12 h-12 text-neutral-600" />
                                </div>

                                {/* Vehicle info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                        <h3 className="text-lg font-semibold text-white">
                                            {vehicle.make} {vehicle.model} {vehicle.year}
                                        </h3>
                                        {vehicle.priority === 'high' && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-red-500/10 text-red-400 rounded-full border border-red-500/30">
                                                <AlertCircle className="w-3 h-3" />
                                                {language === 'ar' ? 'عاجل' : 'Urgent'}
                                            </span>
                                        )}
                                        {vehicle.fuelType === 'Electric' && (
                                            <span className="px-2 py-0.5 text-xs font-medium bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/30">
                                                EV
                                            </span>
                                        )}
                                        {vehicle.fuelType.includes('Hybrid') && (
                                            <span className="px-2 py-0.5 text-xs font-medium bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/30">
                                                Hybrid
                                            </span>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                                        <div>
                                            <p className="text-neutral-500">{language === 'ar' ? 'VIN' : 'VIN'}</p>
                                            <p className="text-neutral-300 font-mono text-xs mt-0.5">
                                                {vehicle.vin.slice(0, 8)}...
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-neutral-500">{language === 'ar' ? 'المسافة' : 'Mileage'}</p>
                                            <p className="text-neutral-300 mt-0.5">
                                                {vehicle.mileage.toLocaleString()} km
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-neutral-500">{language === 'ar' ? 'البائع' : 'Seller'}</p>
                                            <p className="text-neutral-300 mt-0.5">{vehicle.seller}</p>
                                        </div>
                                        <div>
                                            <p className="text-neutral-500">{language === 'ar' ? 'الوقود' : 'Fuel'}</p>
                                            <p className="text-neutral-300 mt-0.5">{vehicle.fuelType}</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-neutral-400">
                                        <span className="flex items-center gap-1">
                                            <MapPin className="w-4 h-4" />
                                            {vehicle.location}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-4 h-4" />
                                            {getTimeAgo(vehicle.arrivalTime)}
                                        </span>
                                    </div>
                                </div>

                                {/* Action button */}
                                <div className="flex lg:flex-col gap-2 mt-4 lg:mt-0">
                                    <Link
                                        href={`/inspector/vehicles/${vehicle.id}/inspect`}
                                        className="flex-1 lg:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-amber-500/25 transition-all duration-300"
                                    >
                                        {language === 'ar' ? 'بدء الفحص' : 'Start Inspection'}
                                        <ArrowRight className={`w-4 h-4 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                                    </Link>
                                    <button className="flex-1 lg:flex-none px-5 py-2.5 text-neutral-400 border border-white/10 rounded-xl hover:bg-white/5 transition-colors">
                                        {language === 'ar' ? 'التفاصيل' : 'Details'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
