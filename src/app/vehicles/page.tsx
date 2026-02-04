'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Grid3X3,
    List,
    ChevronDown,
    Clock,
    Heart,
    X,
    SlidersHorizontal
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { cn, formatPrice, formatCountdown, formatMileage } from '@/lib/utils';
import { vehicles, auctions, getActiveAuctionsWithVehicles } from '@/data/vehicles';

// Vehicle Card Component
function VehicleCard({ vehicle, auction }: { vehicle: typeof vehicles[0]; auction?: typeof auctions[0] }) {
    const { t, language } = useLanguage();
    const [countdown, setCountdown] = useState(auction ? formatCountdown(auction.endTime) : null);

    useEffect(() => {
        if (!auction) return;
        const timer = setInterval(() => {
            setCountdown(formatCountdown(auction.endTime));
        }, 1000);
        return () => clearInterval(timer);
    }, [auction]);

    const isAuction = vehicle.listingType === 'auction' && auction;
    const price = isAuction ? auction.currentBid : 18500000; // Fixed price from data

    return (
        <Link href={isAuction ? `/auctions/${auction.id}` : `/vehicles/${vehicle.id}`} className="card overflow-hidden hover-lift block group">
            {/* Image */}
            <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                    src={vehicle.images[0]}
                    alt={`${vehicle.make} ${vehicle.model}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Badges */}
                <div className="absolute top-3 start-3 flex flex-col gap-2">
                    {/* Listing Type */}
                    <span className={cn(
                        "badge",
                        isAuction ? "badge-accent" : "badge-primary"
                    )}>
                        {isAuction ? t('vehicles.card.currentBid') : t('vehicles.card.fixedPrice')}
                    </span>

                    {/* Reserve Status for Auctions */}
                    {isAuction && (
                        <span className={cn(
                            "badge",
                            auction.reserveMet ? "badge-success" : "badge-warning"
                        )}>
                            {auction.reserveMet ? t('vehicles.card.reserveMet') : t('vehicles.card.reserveNotMet')}
                        </span>
                    )}
                </div>

                {/* Condition Badge */}
                <div className="absolute top-3 end-3">
                    <span className={cn(
                        "badge text-white",
                        vehicle.conditionGrade === 'excellent' && "condition-excellent",
                        vehicle.conditionGrade === 'good' && "condition-good",
                        vehicle.conditionGrade === 'fair' && "condition-fair",
                        vehicle.conditionGrade === 'poor' && "condition-poor"
                    )}>
                        {t(`condition.grades.${vehicle.conditionGrade}`)}
                    </span>
                </div>

                {/* Timer for Auctions */}
                {isAuction && countdown && (
                    <div className={cn(
                        "absolute bottom-3 end-3 bg-black/70 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg flex items-center gap-1 text-sm font-medium auction-timer",
                        countdown.isUrgent && "bg-red-600 urgent"
                    )}>
                        <Clock className="w-4 h-4" />
                        <span>
                            {countdown.days > 0 && `${countdown.days}d `}
                            {countdown.hours.toString().padStart(2, '0')}:
                            {countdown.minutes.toString().padStart(2, '0')}:
                            {countdown.seconds.toString().padStart(2, '0')}
                        </span>
                    </div>
                )}

                {/* Favorite Button */}
                <button
                    onClick={(e) => { e.preventDefault(); }}
                    className="absolute bottom-3 start-3 w-9 h-9 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-gray-500 hover:text-red-500 hover:bg-white transition-all"
                >
                    <Heart className="w-5 h-5" />
                </button>
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                </h3>
                <p className="text-sm text-gray-500 mb-3">
                    {vehicle.variant} • {formatMileage(vehicle.mileage, language)} • {t(`vehicles.filters.trans.${vehicle.transmission}`)}
                </p>

                {/* Specs Row */}
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span>{t(`vehicles.filters.fuel.${vehicle.fuelType}`)}</span>
                    <span>•</span>
                    <span>{vehicle.engineCapacity}</span>
                    <span>•</span>
                    <span>{vehicle.power}</span>
                </div>

                {/* Price Row */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div>
                        <div className="font-bold text-lg text-primary-600 bid-amount">
                            {formatPrice(price, language)}
                        </div>
                    </div>
                    {isAuction && (
                        <div className="text-end">
                            <span className="text-sm text-gray-500">{auction.bidCount} {t('vehicles.card.bids')}</span>
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}

// Filter Sidebar Component
function FilterSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { t } = useLanguage();

    const makes = ['Toyota', 'Mercedes-Benz', 'BMW', 'Honda', 'Kia', 'Ford'];
    const fuelTypes = ['petrol', 'diesel', 'hybrid', 'electric'];
    const transmissions = ['automatic', 'manual'];
    const bodyTypes = ['sedan', 'suv', 'hatchback', 'coupe', 'wagon', 'pickup', 'van'];

    return (
        <>
            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed lg:static inset-y-0 start-0 z-50 w-80 bg-white lg:bg-transparent transform transition-transform duration-300 lg:transform-none overflow-y-auto",
                isOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:translate-x-0 lg:rtl:translate-x-0"
            )}>
                <div className="p-6 lg:p-0">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6 lg:hidden">
                        <h2 className="font-semibold text-lg">{t('vehicles.filters')}</h2>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {/* Make */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('vehicles.filters.make')}</label>
                            <select className="input">
                                <option value="">{t('navigation.categories.all')}</option>
                                {makes.map(make => (
                                    <option key={make} value={make}>{make}</option>
                                ))}
                            </select>
                        </div>

                        {/* Price Range */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('vehicles.filters.priceRange')}</label>
                            <div className="flex gap-2">
                                <input type="number" placeholder="Min" className="input" />
                                <input type="number" placeholder="Max" className="input" />
                            </div>
                        </div>

                        {/* Year Range */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('vehicles.filters.yearRange')}</label>
                            <div className="flex gap-2">
                                <select className="input">
                                    <option value="">Min</option>
                                    {Array.from({ length: 15 }, (_, i) => 2024 - i).map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                                <select className="input">
                                    <option value="">Max</option>
                                    {Array.from({ length: 15 }, (_, i) => 2024 - i).map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Fuel Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('vehicles.filters.fuelType')}</label>
                            <div className="space-y-2">
                                {fuelTypes.map(fuel => (
                                    <label key={fuel} className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                                        <span className="text-sm text-gray-600">{t(`vehicles.filters.fuel.${fuel}`)}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Transmission */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('vehicles.filters.transmission')}</label>
                            <div className="space-y-2">
                                {transmissions.map(trans => (
                                    <label key={trans} className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                                        <span className="text-sm text-gray-600">{t(`vehicles.filters.trans.${trans}`)}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Body Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">{t('vehicles.filters.bodyType')}</label>
                            <div className="grid grid-cols-2 gap-2">
                                {bodyTypes.map(body => (
                                    <label key={body} className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                                        <span className="text-sm text-gray-600">{t(`vehicles.filters.body.${body}`)}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Clear Filters */}
                        <button className="btn btn-outline w-full">
                            {t('vehicles.clearFilters')}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}

export default function VehiclesPage() {
    const { t, language } = useLanguage();
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [sortBy, setSortBy] = useState('relevance');

    // Combine vehicles with their auctions
    const auctionVehicles = getActiveAuctionsWithVehicles();
    const allListings = vehicles.map(vehicle => {
        const auction = auctions.find(a => a.vehicleId === vehicle.id);
        return { vehicle, auction };
    });

    const sortOptions = [
        { value: 'relevance', label: t('vehicles.sort.relevance') },
        { value: 'priceAsc', label: t('vehicles.sort.priceAsc') },
        { value: 'priceDesc', label: t('vehicles.sort.priceDesc') },
        { value: 'yearDesc', label: t('vehicles.sort.yearDesc') },
        { value: 'endingSoon', label: t('vehicles.sort.endingSoon') },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-100">
                <div className="container-app py-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('vehicles.title')}</h1>
                    <p className="text-gray-500">{t('vehicles.subtitle')}</p>
                </div>
            </div>

            <div className="container-app py-8">
                <div className="flex gap-8">
                    {/* Sidebar */}
                    <div className="hidden lg:block w-72 flex-shrink-0">
                        <div className="sticky top-24">
                            <h2 className="font-semibold text-lg mb-4">{t('vehicles.filters')}</h2>
                            <FilterSidebar isOpen={isFilterOpen} onClose={() => setIsFilterOpen(false)} />
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 min-w-0">
                        {/* Toolbar */}
                        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
                            <div className="flex items-center gap-3">
                                {/* Mobile Filter Button */}
                                <button
                                    onClick={() => setIsFilterOpen(true)}
                                    className="lg:hidden btn btn-outline"
                                >
                                    <SlidersHorizontal className="w-4 h-4" />
                                    {t('vehicles.filters')}
                                </button>

                                {/* Results Count */}
                                <span className="text-sm text-gray-500">
                                    {t('vehicles.resultsCount', { count: allListings.length.toString() })}
                                </span>
                            </div>

                            <div className="flex items-center gap-3">
                                {/* Sort */}
                                <div className="relative">
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="input pe-10 appearance-none cursor-pointer"
                                    >
                                        {sortOptions.map(option => (
                                            <option key={option.value} value={option.value}>{option.label}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                </div>

                                {/* View Toggle */}
                                <div className="hidden sm:flex items-center border border-gray-200 rounded-lg p-1">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={cn(
                                            "p-2 rounded",
                                            viewMode === 'grid' ? "bg-primary-100 text-primary-600" : "text-gray-400 hover:text-gray-600"
                                        )}
                                    >
                                        <Grid3X3 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={cn(
                                            "p-2 rounded",
                                            viewMode === 'list' ? "bg-primary-100 text-primary-600" : "text-gray-400 hover:text-gray-600"
                                        )}
                                    >
                                        <List className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Listings Grid */}
                        <div className={cn(
                            "grid gap-6",
                            viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"
                        )}>
                            {allListings.map(({ vehicle, auction }, index) => (
                                <motion.div
                                    key={vehicle.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                >
                                    <VehicleCard vehicle={vehicle} auction={auction} />
                                </motion.div>
                            ))}
                        </div>

                        {/* Load More */}
                        <div className="mt-10 text-center">
                            <button className="btn btn-outline">
                                Load More Vehicles
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Filter Sidebar */}
            <FilterSidebar isOpen={isFilterOpen} onClose={() => setIsFilterOpen(false)} />
        </div>
    );
}
