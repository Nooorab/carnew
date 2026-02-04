'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '@/lib/i18n';
import { formatPrice, formatCountdown, getBidIncrement } from '@/lib/utils';
import { useSocket } from '@/hooks/useSocket';
import { Clock, Users, Wifi, WifiOff, AlertTriangle, Check } from 'lucide-react';

interface LiveBiddingWidgetProps {
    auctionId: string;
    initialBid: number;
    startingPrice: number;
    reservePrice: number;
    endTime: string;
    bidCount: number;
    reserveMet: boolean;
    mediationFee: number;
}

export function LiveBiddingWidget({
    auctionId,
    initialBid,
    startingPrice,
    endTime: initialEndTime,
    bidCount: initialBidCount,
    reserveMet: initialReserveMet,
    mediationFee,
}: LiveBiddingWidgetProps) {
    const { language } = useLanguage();
    const [currentBid, setCurrentBid] = useState(initialBid);
    const [bidCount, setBidCount] = useState(initialBidCount);
    const [reserveMet, setReserveMet] = useState(initialReserveMet);
    const [endTime, setEndTime] = useState(initialEndTime);
    const [countdown, setCountdown] = useState(formatCountdown(initialEndTime));
    const [bidAmount, setBidAmount] = useState('');
    const [isMaxBid, setIsMaxBid] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [auctionEnded, setAuctionEnded] = useState(false);
    const [lastBidAnimation, setLastBidAnimation] = useState(false);

    const minBid = currentBid > 0
        ? currentBid + getBidIncrement(currentBid)
        : startingPrice;

    // Define types inline for callback type safety
    type BidUpdate = {
        auctionId: string;
        id: string;
        amount: number;
        createdAt: string;
        newEndTime?: string;
        reserveMet: boolean;
        bidCount: number;
    };

    type TimeExtensionData = {
        auctionId: string;
        newEndTime: string;
    };

    // Real-time socket connection
    const { isConnected, viewerCount } = useSocket({
        auctionId,
        onNewBid: useCallback((bid: BidUpdate) => {
            setCurrentBid(bid.amount);
            setBidCount(bid.bidCount);
            setReserveMet(bid.reserveMet);
            if (bid.newEndTime) {
                setEndTime(bid.newEndTime);
            }
            // Trigger animation
            setLastBidAnimation(true);
            setTimeout(() => setLastBidAnimation(false), 1000);
        }, []),
        onAuctionEnd: useCallback(() => {
            setAuctionEnded(true);
        }, []),
        onTimeExtension: useCallback((data: TimeExtensionData) => {
            setEndTime(data.newEndTime);
        }, []),
    });

    // Update countdown every second
    useEffect(() => {
        const timer = setInterval(() => {
            const newCountdown = formatCountdown(endTime);
            setCountdown(newCountdown);

            // Check if auction ended
            if (newCountdown.days === 0 && newCountdown.hours === 0 &&
                newCountdown.minutes === 0 && newCountdown.seconds === 0) {
                setAuctionEnded(true);
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [endTime]);

    const handleSubmitBid = async () => {
        setError('');
        setSuccess('');

        const amount = parseInt(bidAmount);
        if (!amount || amount < minBid) {
            setError(language === 'ar'
                ? `الحد الأدنى للمزايدة ${minBid.toLocaleString()} ل.س`
                : `Minimum bid is ${minBid.toLocaleString()} SYP`);
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch('/api/bids', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    auctionId,
                    amount,
                    isMaxBid,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to place bid');
            }

            setSuccess(language === 'ar' ? 'تم تقديم مزايدتك بنجاح!' : 'Bid placed successfully!');
            setBidAmount('');

            // Clear success message after 3 seconds
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to place bid');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (auctionEnded) {
        return (
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-6 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <Clock className="w-8 h-8 text-amber-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                    {language === 'ar' ? 'انتهى المزاد' : 'Auction Ended'}
                </h3>
                <p className="text-2xl font-bold text-amber-400">
                    {formatPrice(currentBid, language as 'ar' | 'en')}
                </p>
                <p className="text-neutral-400 mt-2">
                    {reserveMet
                        ? (language === 'ar' ? 'تم الوصول للحد الأدنى' : 'Reserve was met')
                        : (language === 'ar' ? 'لم يتم الوصول للحد الأدنى' : 'Reserve was not met')}
                </p>
            </div>
        );
    }

    return (
        <div className="bg-neutral-900/50 border border-white/5 rounded-2xl overflow-hidden">
            {/* Connection status */}
            <div className={`flex items-center justify-between px-4 py-2 text-xs ${isConnected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                }`}>
                <div className="flex items-center gap-1.5">
                    {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    <span>{isConnected
                        ? (language === 'ar' ? 'متصل مباشرة' : 'Live')
                        : (language === 'ar' ? 'جاري الاتصال...' : 'Connecting...')}</span>
                </div>
                {isConnected && viewerCount > 0 && (
                    <div className="flex items-center gap-1.5">
                        <Users className="w-3 h-3" />
                        <span>{viewerCount} {language === 'ar' ? 'مشاهد' : 'watching'}</span>
                    </div>
                )}
            </div>

            {/* Current bid */}
            <div className={`p-4 border-b border-white/5 transition-colors ${lastBidAnimation ? 'bg-amber-500/20' : ''
                }`}>
                <div className="flex items-center justify-between mb-2">
                    <span className="text-neutral-400 text-sm">
                        {language === 'ar' ? 'أعلى مزايدة' : 'Current Bid'}
                    </span>
                    <span className="flex items-center gap-1.5 text-neutral-400 text-sm">
                        <Users className="w-4 h-4" />
                        {bidCount} {language === 'ar' ? 'مزايدات' : 'bids'}
                    </span>
                </div>
                <p className={`text-2xl font-bold text-white transition-transform ${lastBidAnimation ? 'scale-110' : ''
                    }`}>
                    {formatPrice(currentBid, language as 'ar' | 'en')}
                </p>
                <div className="flex items-center gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${reserveMet
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/20 text-amber-400'
                        }`}>
                        {reserveMet
                            ? (language === 'ar' ? 'تم الوصول للحد الأدنى' : 'Reserve met')
                            : (language === 'ar' ? 'لم يتم الوصول للحد الأدنى' : 'Reserve not met')}
                    </span>
                </div>
            </div>

            {/* Countdown */}
            <div className={`p-4 border-b border-white/5 ${countdown.isUrgent ? 'bg-red-500/10' : 'bg-neutral-800/50'
                }`}>
                <div className="flex items-center gap-2 mb-2">
                    <Clock className={`w-4 h-4 ${countdown.isUrgent ? 'text-red-500 animate-pulse' : 'text-neutral-400'}`} />
                    <span className={`text-sm ${countdown.isUrgent ? 'text-red-400' : 'text-neutral-400'}`}>
                        {language === 'ar' ? 'ينتهي في' : 'Ends in'}
                    </span>
                </div>
                <div className="flex items-center gap-3">
                    {countdown.days > 0 && (
                        <div className="text-center">
                            <p className="text-xl font-bold text-white">{countdown.days}</p>
                            <p className="text-xs text-neutral-500">{language === 'ar' ? 'أيام' : 'days'}</p>
                        </div>
                    )}
                    <div className="text-center">
                        <p className="text-xl font-bold text-white">{countdown.hours}</p>
                        <p className="text-xs text-neutral-500">{language === 'ar' ? 'ساعات' : 'hrs'}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-xl font-bold text-white">{countdown.minutes}</p>
                        <p className="text-xs text-neutral-500">{language === 'ar' ? 'دقائق' : 'min'}</p>
                    </div>
                    <div className="text-center">
                        <p className={`text-xl font-bold ${countdown.isUrgent ? 'text-red-500' : 'text-white'}`}>
                            {countdown.seconds}
                        </p>
                        <p className="text-xs text-neutral-500">{language === 'ar' ? 'ثواني' : 'sec'}</p>
                    </div>
                </div>
            </div>

            {/* Bid input */}
            <div className="p-4 space-y-4">
                {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <p className="text-sm text-red-400">{error}</p>
                    </div>
                )}

                {success && (
                    <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                        <Check className="w-4 h-4 text-emerald-500" />
                        <p className="text-sm text-emerald-400">{success}</p>
                    </div>
                )}

                <div>
                    <label className="block text-sm text-neutral-400 mb-1.5">
                        {isMaxBid
                            ? (language === 'ar' ? 'الحد الأقصى للمزايدة' : 'Maximum Bid')
                            : (language === 'ar' ? 'مزايدتك' : 'Your Bid')}
                    </label>
                    <div className="relative">
                        <input
                            type="number"
                            value={bidAmount}
                            onChange={(e) => setBidAmount(e.target.value)}
                            placeholder={minBid.toLocaleString()}
                            disabled={isSubmitting}
                            className="w-full px-4 py-3 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500/50 text-lg disabled:opacity-50"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">
                            {language === 'ar' ? 'ل.س' : 'SYP'}
                        </span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">
                        {language === 'ar' ? 'الحد الأدنى' : 'Minimum'}: {formatPrice(minBid, language as 'ar' | 'en')}
                    </p>
                </div>

                {/* Max bid toggle */}
                <label className="flex items-center gap-3 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={isMaxBid}
                        onChange={(e) => setIsMaxBid(e.target.checked)}
                        className="w-5 h-5 rounded border-neutral-600 text-amber-500 focus:ring-amber-500"
                    />
                    <div>
                        <p className="text-sm text-neutral-300">
                            {language === 'ar' ? 'استخدام المزايدة التلقائية' : 'Use Auto-bid (Max Bid)'}
                        </p>
                        <p className="text-xs text-neutral-500">
                            {language === 'ar'
                                ? 'نزايد عنك تلقائياً حتى هذا المبلغ'
                                : 'We bid automatically up to this amount'}
                        </p>
                    </div>
                </label>

                <button
                    onClick={handleSubmitBid}
                    disabled={isSubmitting}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-amber-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting
                        ? (language === 'ar' ? 'جاري الإرسال...' : 'Placing bid...')
                        : (language === 'ar' ? 'تقديم المزايدة' : 'Place Bid')}
                </button>

                <p className="text-xs text-center text-neutral-500">
                    {language === 'ar' ? 'رسوم الوساطة' : 'Mediation fee'}: {formatPrice(mediationFee, language as 'ar' | 'en')}
                </p>
            </div>
        </div>
    );
}
