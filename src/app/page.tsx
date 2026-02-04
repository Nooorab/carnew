'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Search,
  ArrowRight,
  ArrowLeft,
  Shield,
  Clock,
  TrendingUp,
  Car,
  Truck,
  Building2,
  Gavel,
  Users,
  ClipboardCheck
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { cn, formatPrice, formatCountdown } from '@/lib/utils';
import { platformStats, categories } from '@/data/vehicles';
import { useState, useEffect } from 'react';

// Hero Section
function HeroSection() {
  const { t, language, direction } = useLanguage();
  const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <section className="relative min-h-[600px] lg:min-h-[700px] flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-hero" />
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920')] bg-cover bg-center opacity-20" />

      {/* Overlay Pattern */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
      }} />

      <div className="container-app relative z-10 py-16 lg:py-24">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {t('hero.title')}
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-8 leading-relaxed">
              {t('hero.subtitle')}
            </p>
          </motion.div>

          {/* Search Box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white rounded-2xl p-2 shadow-xl max-w-2xl"
          >
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 relative">
                <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder={t('common.searchPlaceholder')}
                  className="w-full ps-12 pe-4 py-3.5 rounded-xl bg-gray-50 border-none focus:bg-white focus:ring-2 focus:ring-primary-500 transition-all text-gray-900"
                />
              </div>
              <button className="btn btn-primary py-3.5 px-8 rounded-xl text-base">
                {t('hero.searchButton')}
              </button>
            </div>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-wrap gap-4 mt-8"
          >
            <Link href="/auctions" className="btn btn-accent py-3 px-6 text-base">
              {t('hero.exploreButton')}
              <Arrow className="w-5 h-5" />
            </Link>
            <Link href="/how-it-works" className="btn btn-outline bg-white/10 text-white border-white/30 hover:bg-white/20 py-3 px-6 text-base">
              {t('navigation.howItWorks')}
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Stats Section
function StatsSection() {
  const { t, language } = useLanguage();

  const stats = [
    { value: platformStats.vehiclesSold, label: t('hero.stats.vehiclesSold'), icon: Car },
    { value: platformStats.activeAuctions, label: t('hero.stats.activeAuctions'), icon: Gavel },
    { value: platformStats.happyCustomers, label: t('hero.stats.happyCustomers'), icon: Users },
    { value: platformStats.inspectionPoints, label: t('hero.stats.inspectionPoints'), icon: ClipboardCheck },
  ];

  return (
    <section className="py-12 bg-white border-b border-gray-100">
      <div className="container-app">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-100 text-primary-600 mb-4">
                <stat.icon className="w-7 h-7" />
              </div>
              <div className="text-3xl lg:text-4xl font-bold text-gray-900 mb-1">
                {stat.value.toLocaleString(language === 'ar' ? 'ar-SY' : 'en-US')}
              </div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Categories Section
function CategoriesSection() {
  const { t, language, direction } = useLanguage();
  const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;

  const categoryIcons: Record<string, React.ElementType> = {
    cars: Car,
    suv: Truck,
    trucks: Truck,
    commercial: Building2,
  };

  return (
    <section className="py-16 bg-gray-50">
      <div className="container-app">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
              {t('navigation.categories.all')}
            </h2>
            <p className="text-gray-500">{t('vehicles.subtitle')}</p>
          </div>
          <Link href="/vehicles" className="hidden sm:flex items-center gap-2 text-primary-600 font-medium hover:text-primary-700 transition-colors">
            {t('common.viewAll')}
            <Arrow className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {categories.map((category, index) => {
            const Icon = categoryIcons[category.id] || Car;
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Link
                  href={`/vehicles?category=${category.id}`}
                  className="card p-6 hover-lift block text-center group"
                >
                  <div className="w-16 h-16 rounded-2xl bg-primary-100 text-primary-600 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-600 group-hover:text-white transition-all">
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {language === 'ar' ? category.nameAr : category.nameEn}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {category.count} {t('vehicles.card.bids')}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Auction Timer Component
function AuctionTimer({ endTime }: { endTime: string }) {
  const { t } = useLanguage();
  const [countdown, setCountdown] = useState(formatCountdown(endTime));

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(formatCountdown(endTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [endTime]);

  return (
    <div className={cn(
      "flex items-center gap-1 text-sm font-medium auction-timer",
      countdown.isUrgent && "urgent animate-countdown-urgency"
    )}>
      <Clock className="w-4 h-4" />
      <span>
        {countdown.days > 0 && `${countdown.days}${t('auction.days').charAt(0)} `}
        {countdown.hours.toString().padStart(2, '0')}:
        {countdown.minutes.toString().padStart(2, '0')}:
        {countdown.seconds.toString().padStart(2, '0')}
      </span>
    </div>
  );
}

// Featured Auctions Section
function FeaturedAuctionsSection() {
  const { t, language, direction } = useLanguage();
  const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;
  const [auctions, setAuctions] = useState<Array<{
    id: string;
    currentBid: number;
    bidCount: number;
    endTime: string;
    reserveMet: boolean;
    vehicle: {
      make: string;
      model: string;
      year: number;
      mileage: number;
      variant?: string;
      images: string[];
    };
  }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAuctions() {
      try {
        const response = await fetch('/api/auctions?limit=4&status=active');
        const data = await response.json();
        if (data.success) {
          setAuctions(data.auctions || []);
        }
      } catch (error) {
        console.error('Failed to fetch auctions:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAuctions();
  }, []);

  return (
    <section className="py-16 bg-white">
      <div className="container-app">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
              {t('auction.title')}
            </h2>
            <p className="text-gray-500">{t('auction.subtitle')}</p>
          </div>
          <Link href="/auctions" className="hidden sm:flex items-center gap-2 text-primary-600 font-medium hover:text-primary-700 transition-colors">
            {t('common.viewAll')}
            <Arrow className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="card overflow-hidden animate-pulse">
                <div className="aspect-[4/3] bg-gray-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-5 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : auctions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            {language === 'ar' ? 'لا توجد مزادات نشطة حالياً' : 'No active auctions at the moment'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {auctions.map((auction, index) => (
              <motion.div
                key={auction.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Link href={`/auctions/${auction.id}`} className="card overflow-hidden hover-lift block group">
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={auction.vehicle.images?.[0] || 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800'}
                      alt={`${auction.vehicle.make} ${auction.vehicle.model}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Reserve Badge */}
                    <div className={cn(
                      "absolute top-3 start-3 badge",
                      auction.reserveMet ? "badge-success" : "badge-warning"
                    )}>
                      {auction.reserveMet ? t('vehicles.card.reserveMet') : t('vehicles.card.reserveNotMet')}
                    </div>
                    {/* Timer */}
                    <div className="absolute bottom-3 end-3 bg-black/70 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg">
                      <AuctionTimer endTime={auction.endTime} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                      {auction.vehicle.year} {auction.vehicle.make} {auction.vehicle.model}
                    </h3>
                    <p className="text-sm text-gray-500 mb-3">
                      {auction.vehicle.variant || ''} • {auction.vehicle.mileage?.toLocaleString() || 0} km
                    </p>

                    {/* Price */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-gray-500">{t('vehicles.card.currentBid')}</div>
                        <div className="font-bold text-primary-600 bid-amount">
                          {formatPrice(auction.currentBid, language)}
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="text-xs text-gray-500">{auction.bidCount} {t('vehicles.card.bids')}</div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center sm:hidden">
          <Link href="/auctions" className="btn btn-outline">
            {t('common.viewAll')}
            <Arrow className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// Trust Section
function TrustSection() {
  const { t, language } = useLanguage();

  const features = [
    {
      icon: ClipboardCheck,
      title: language === 'ar' ? 'فحص 170 نقطة' : '170-Point Inspection',
      description: language === 'ar'
        ? 'كل مركبة تخضع لفحص شامل من قبل خبراء معتمدين'
        : 'Every vehicle undergoes comprehensive inspection by certified experts',
    },
    {
      icon: Shield,
      title: language === 'ar' ? 'حماية المشتري' : 'Buyer Protection',
      description: language === 'ar'
        ? 'ضمانات شاملة وحق الإرجاع لراحة بالك'
        : 'Comprehensive warranties and return rights for your peace of mind',
    },
    {
      icon: TrendingUp,
      title: language === 'ar' ? 'أسعار السوق العادلة' : 'Fair Market Prices',
      description: language === 'ar'
        ? 'المزادات تضمن حصولك على أفضل قيمة لسيارتك'
        : 'Auctions ensure you get the best value for your vehicle',
    },
  ];

  return (
    <section className="py-16 bg-primary-900 text-white">
      <div className="container-app">
        <div className="text-center mb-12">
          <h2 className="text-2xl lg:text-3xl font-bold mb-4">
            {language === 'ar' ? 'لماذا تختار مزاد سوريا للسيارات؟' : 'Why Choose Syria Auto Auction?'}
          </h2>
          <p className="text-white/70 max-w-2xl mx-auto">
            {language === 'ar'
              ? 'نحن ملتزمون بجعل عملية شراء وبيع السيارات آمنة وشفافة وسهلة'
              : 'We are committed to making car buying and selling safe, transparent, and easy'}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6">
                <feature.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-white/70 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// CTA Section
function CTASection() {
  const { t, language, direction } = useLanguage();
  const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <section className="py-16 bg-gradient-to-br from-accent-500 to-accent-600">
      <div className="container-app">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="text-center lg:text-start">
            <h2 className="text-2xl lg:text-3xl font-bold text-white mb-3">
              {t('seller.sellYourCar')}
            </h2>
            <p className="text-white/80 text-lg">
              {language === 'ar'
                ? 'احصل على أفضل سعر لسيارتك من خلال مزادنا الشفاف'
                : 'Get the best price for your car through our transparent auction'}
            </p>
          </div>
          <Link href="/sell" className="btn bg-white text-accent-600 hover:bg-gray-100 py-3.5 px-8 text-base font-semibold">
            {t('seller.getStarted')}
            <Arrow className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// Main Homepage
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <FeaturedAuctionsSection />
      <CategoriesSection />
      <TrustSection />
      <CTASection />
    </>
  );
}
