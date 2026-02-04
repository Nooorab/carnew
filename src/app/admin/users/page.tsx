'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import {
    Search,
    MoreVertical,
    Shield,
    User,
    Briefcase,
    Wrench,
    CheckCircle,
    XCircle,
    Mail,
    Phone,
} from 'lucide-react';

// Mock users data
const users = [
    { id: 'u1', name: 'Ahmed Mohammed', email: 'ahmed@example.com', phone: '+963 XXX XXX 001', role: 'user', verified: true, joinedAt: '2024-10-15', bidsCount: 15, wonCount: 2 },
    { id: 'u2', name: 'Sarah Ibrahim', email: 'sarah@example.com', phone: '+963 XXX XXX 002', role: 'seller', verified: true, joinedAt: '2024-08-20', bidsCount: 0, wonCount: 0 },
    { id: 'u3', name: 'Omar Hassan', email: 'omar@example.com', phone: '+963 XXX XXX 003', role: 'inspector', verified: true, joinedAt: '2024-06-10', bidsCount: 0, wonCount: 0 },
    { id: 'u4', name: 'Fatima Ali', email: 'fatima@example.com', phone: '+963 XXX XXX 004', role: 'user', verified: false, joinedAt: '2024-12-01', bidsCount: 3, wonCount: 0 },
    { id: 'u5', name: 'System Admin', email: 'admin@platform.com', phone: '+963 XXX XXX 000', role: 'admin', verified: true, joinedAt: '2024-01-01', bidsCount: 0, wonCount: 0 },
];

const roleConfig = {
    user: { label: 'User', labelAr: 'مستخدم', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: User },
    seller: { label: 'Seller', labelAr: 'بائع', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', icon: Briefcase },
    inspector: { label: 'Inspector', labelAr: 'فاحص', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: Wrench },
    admin: { label: 'Admin', labelAr: 'مسؤول', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', icon: Shield },
};

export default function AdminUsersPage() {
    const { language } = useLanguage();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-white">
                        {language === 'ar' ? 'إدارة المستخدمين' : 'User Management'}
                    </h1>
                    <p className="text-neutral-400 mt-1">
                        {language === 'ar' ? `${users.length} مستخدمين مسجلين` : `${users.length} registered users`}
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
                    <input
                        type="text"
                        placeholder={language === 'ar' ? 'بحث بالاسم أو البريد...' : 'Search by name or email...'}
                        className="w-full pl-10 pr-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-red-500/50"
                    />
                </div>
                <div className="flex gap-2">
                    <select className="px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-red-500/50">
                        <option value="">{language === 'ar' ? 'كل الأدوار' : 'All Roles'}</option>
                        <option value="user">{language === 'ar' ? 'مستخدم' : 'User'}</option>
                        <option value="seller">{language === 'ar' ? 'بائع' : 'Seller'}</option>
                        <option value="inspector">{language === 'ar' ? 'فاحص' : 'Inspector'}</option>
                        <option value="admin">{language === 'ar' ? 'مسؤول' : 'Admin'}</option>
                    </select>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-400">
                        {users.filter((u) => u.role === 'user').length}
                    </p>
                    <p className="text-sm text-blue-400/70">{language === 'ar' ? 'مستخدمين' : 'Users'}</p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-emerald-400">
                        {users.filter((u) => u.role === 'seller').length}
                    </p>
                    <p className="text-sm text-emerald-400/70">{language === 'ar' ? 'بائعين' : 'Sellers'}</p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-amber-400">
                        {users.filter((u) => u.role === 'inspector').length}
                    </p>
                    <p className="text-sm text-amber-400/70">{language === 'ar' ? 'فاحصين' : 'Inspectors'}</p>
                </div>
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-red-400">
                        {users.filter((u) => u.role === 'admin').length}
                    </p>
                    <p className="text-sm text-red-400/70">{language === 'ar' ? 'مسؤولين' : 'Admins'}</p>
                </div>
            </div>

            {/* Users list */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'المستخدم' : 'User'}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'التواصل' : 'Contact'}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'الدور' : 'Role'}
                                </th>
                                <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">
                                    {language === 'ar' ? 'النشاط' : 'Activity'}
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
                            {users.map((user) => {
                                const role = roleConfig[user.role as keyof typeof roleConfig];
                                const RoleIcon = role.icon;

                                return (
                                    <tr key={user.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold">
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-white">{user.name}</p>
                                                    <p className="text-sm text-neutral-500">
                                                        {language === 'ar' ? 'انضم' : 'Joined'} {user.joinedAt}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <p className="flex items-center gap-2 text-sm text-neutral-300">
                                                    <Mail className="w-3.5 h-3.5 text-neutral-500" />
                                                    {user.email}
                                                </p>
                                                <p className="flex items-center gap-2 text-sm text-neutral-400">
                                                    <Phone className="w-3.5 h-3.5 text-neutral-500" />
                                                    {user.phone}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 ${role.bg} ${role.color} border ${role.border} rounded-full text-sm font-medium`}>
                                                <RoleIcon className="w-3.5 h-3.5" />
                                                {language === 'ar' ? role.labelAr : role.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {user.role === 'user' && (
                                                <div className="text-sm">
                                                    <p className="text-neutral-300">
                                                        {user.bidsCount} {language === 'ar' ? 'مزايدات' : 'bids'}
                                                    </p>
                                                    <p className="text-neutral-500">
                                                        {user.wonCount} {language === 'ar' ? 'فاز' : 'won'}
                                                    </p>
                                                </div>
                                            )}
                                            {user.role !== 'user' && (
                                                <span className="text-neutral-500">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {user.verified ? (
                                                <span className="inline-flex items-center gap-1.5 text-emerald-400 text-sm">
                                                    <CheckCircle className="w-4 h-4" />
                                                    {language === 'ar' ? 'موثق' : 'Verified'}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 text-amber-400 text-sm">
                                                    <XCircle className="w-4 h-4" />
                                                    {language === 'ar' ? 'غير موثق' : 'Unverified'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end">
                                                <button className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                                                    <MoreVertical className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
