'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface AuctionUpdate {
    currentBid: number;
    bidCount: number;
    reserveMet: boolean;
    endTime: string;
    status: string;
}

interface BidUpdate {
    id: string;
    amount: number;
    createdAt: string;
    isAutoBid: boolean;
}

interface UseAuctionPollingOptions {
    auctionId: string;
    pollingInterval?: number; // in milliseconds
    enabled?: boolean;
    onUpdate?: (auction: AuctionUpdate, bids: BidUpdate[]) => void;
}

export function useAuctionPolling({
    auctionId,
    pollingInterval = 3000, // Poll every 3 seconds
    enabled = true,
    onUpdate,
}: UseAuctionPollingOptions) {
    const [auction, setAuction] = useState<AuctionUpdate | null>(null);
    const [latestBids, setLatestBids] = useState<BidUpdate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const lastBidRef = useRef<number>(0);

    const fetchUpdates = useCallback(async () => {
        if (!enabled) return;

        try {
            const response = await fetch(`/api/auctions/${auctionId}/updates`, {
                cache: 'no-store',
            });

            if (!response.ok) {
                throw new Error('Failed to fetch updates');
            }

            const data = await response.json();

            // Check if bid changed
            const newBid = data.auction.currentBid;
            const bidChanged = newBid !== lastBidRef.current;

            if (bidChanged || !auction) {
                setAuction(data.auction);
                setLatestBids(data.latestBids);
                setLastUpdated(new Date());
                lastBidRef.current = newBid;

                if (bidChanged && onUpdate) {
                    onUpdate(data.auction, data.latestBids);
                }
            }

            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsLoading(false);
        }
    }, [auctionId, enabled, auction, onUpdate]);

    useEffect(() => {
        // Initial fetch
        fetchUpdates();

        // Set up polling
        const interval = setInterval(fetchUpdates, pollingInterval);

        return () => clearInterval(interval);
    }, [fetchUpdates, pollingInterval]);

    // Trigger immediate update after placing a bid
    const triggerUpdate = useCallback(() => {
        setIsLoading(true);
        fetchUpdates();
    }, [fetchUpdates]);

    return {
        auction,
        latestBids,
        isLoading,
        error,
        lastUpdated,
        triggerUpdate,
    };
}
