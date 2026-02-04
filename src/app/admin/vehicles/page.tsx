'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import {
    Car,
    Plus,
    Search,
    Filter,
    Eye,
    Edit,
    Trash2,
    CheckCircle,
    Clock,
} from 'lucide-react';

// Mock vehicles data
const vehicles = [
    { id: 'v1', make: 'BMW', model: 'X5 xDrive40i', year: 2022, vin: 'WBAJB9C51LB123456', mileage: 28000, status: 'listed', inspection: 91 },
    { id: 'v2', make: 'Mercedes-Benz', model: 'C 300', year: 2021, vin: 'WDDWF4KB5LR654321', mileage: 35000, status: 'inspected', inspection: 88 },
    { id: 'v3', make: 'Audi', model: 'A4 Avant', year: 2023, vin: 'WAUZZZF43NA987654', mileage: 12000, status: 'pending', inspection: null },
    { id: 'v4', make: 'Tesla', model: 'Model 3 LR', year: 2023, vin: '5YJ3E1EA1NF456789', mileage: 15000, status: 'sold', inspection: 95 },
    { id: 'v5', make: 'Volvo', model: 'XC90 T8', year: 2021, vin: 'YV4A22PK5M1111111', mileage: 38000, status: 'inspected', inspection: 82 },
];

const statusConfig = {
    pending: { label: 'Pending', labelAr: 'معلق', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: Clock },
    inspected: { label: 'Inspected', labelAr: 'تم الفحص', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: CheckCircle },
    listed: { label: 'Listed', labelAr: 'معروض', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', icon: CheckCircle },
    sold: { label: 'Sold', labelAr: 'مباع', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', icon: CheckCircle },
};

export default function AdminVehiclesPage() {
    const { language } = useLanguage();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white">
                        {language === 'ar' ? 'إدارة المركبات' : 'Vehicle Management'}
                    </h1>
                    <p className="text-neutral-400 mt-1">
                        {language === 'ar' ? `${vehicles.length} مركبة في النظام` : `${vehicles.length} vehicles in the system`}
                    </p>
                </div>
                <Link
                    href="/admin/vehicles/new"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-orange-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-red-500/25 transition-all"
                >
                    <Plus className="w-4 h-4" />
                    {language === 'ar' ? 'إضافة مركبة' : 'Add Vehicle'}
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
                    <input
                        type="text"
                        placeholder={language === 'ar' ? 'بحث بالماركة، الموديل، VIN...' : 'Search by make, model, VIN...'}
                        className="w-full pl-10 pr-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-red-500/50"
                    />
                </div>
                <div className="flex gap-2">
                    <select className="px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-red-500/50">
                        <option value="">{language === 'ar' ? 'كل الحالات' : 'All Status'}</option>
                        <option value="pending">{language === 'ar' ? 'معلق' : 'Pending'}</option>
                        <option value="inspected">{language === 'ar' ? 'تم الفحص' : 'Inspected'}</option>
                        <option value="listed">{language === 'ar' ? 'معروض' : 'Listed'}</option>
                        <option value="sold">{language === 'ar' ? 'مباع' : 'Sold'}</option>
                    </select>
                    <button className="px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-neutral-400 hover:text-white transition-colors">
                        <Filter className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'المركبة' : 'Vehicle'}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    VIN
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'المسافة' : 'Mileage'}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'الفحص' : 'Inspection'}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'الحالة' : 'Status'}
                                </th>
                                <th className="px-6 py-4 text-right text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'الإجراءات' : 'Actions'}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {vehicles.map((vehicle) => {
                                const status = statusConfig[vehicle.status as keyof typeof statusConfig];
                                const StatusIcon = status.icon;

                                return (
                                    <tr key={vehicle.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-xl bg-neutral-800 flex items-center justify-center">
                                                    <Car className="w-6 h-6 text-neutral-500" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-white">
                                                        {vehicle.make} {vehicle.model}
                                                    </p>
                                                    <p className="text-sm text-neutral-500">{vehicle.year}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-neutral-300 font-mono text-sm">{vehicle.vin.slice(0, 11)}...</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-neutral-300">{vehicle.mileage.toLocaleString()} km</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            {vehicle.inspection ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="relative w-8 h-8">
                                                        <svg className="w-8 h-8 -rotate-90">
                                                            <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="3" fill="none" className="text-neutral-800" />
                                                            <circle
                                                                cx="16"
                                                                cy="16"
                                                                r="12"
                                                                stroke="currentColor"
                                                                strokeWidth="3"
                                                                fill="none"
                                                                strokeDasharray={`${vehicle.inspection * 0.75} 75`}
                                                                className={vehicle.inspection >= 90 ? 'text-emerald-500' : vehicle.inspection >= 80 ? 'text-blue-500' : 'text-amber-500'}
                                                            />
                                                        </svg>
                                                    </div>
                                                    <span className="text-neutral-300">{vehicle.inspection}%</span>
                                                </div>
                                            ) : (
                                                <span className="text-neutral-500">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 ${status.bg} ${status.color} border ${status.border} rounded-full text-sm font-medium`}>
                                                <StatusIcon className="w-3.5 h-3.5" />
                                                {language === 'ar' ? status.labelAr : status.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 text-neutral-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
                    <p className="text-sm text-neutral-500">
                        {language === 'ar' ? 'عرض 1-5 من 156' : 'Showing 1-5 of 156'}
                    </p>
                    <div className="flex items-center gap-2">
                        <button className="px-3 py-1.5 bg-neutral-800 text-neutral-400 rounded-lg hover:text-white transition-colors">
                            {language === 'ar' ? 'السابق' : 'Previous'}
                        </button>
                        <button className="px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg">
                            1
                        </button>
                        <button className="px-3 py-1.5 bg-neutral-800 text-neutral-400 rounded-lg hover:text-white transition-colors">
                            2
                        </button>
                        <button className="px-3 py-1.5 bg-neutral-800 text-neutral-400 rounded-lg hover:text-white transition-colors">
                            3
                        </button>
                        <button className="px-3 py-1.5 bg-neutral-800 text-neutral-400 rounded-lg hover:text-white transition-colors">
                            {language === 'ar' ? 'التالي' : 'Next'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
