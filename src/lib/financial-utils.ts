// Currency conversion utilities
// Exchange rates - in production, use a real-time API

const EXCHANGE_RATES = {
    SEK_TO_EUR: 0.087,
    SEK_TO_USD: 0.095,
    SEK_TO_GBP: 0.074,
};

export interface CurrencyConversion {
    sek: number;
    eur: number;
    usd: number;
    gbp: number;
}

export function convertCurrency(amountSEK: number): CurrencyConversion {
    return {
        sek: amountSEK,
        eur: Math.round(amountSEK * EXCHANGE_RATES.SEK_TO_EUR),
        usd: Math.round(amountSEK * EXCHANGE_RATES.SEK_TO_USD),
        gbp: Math.round(amountSEK * EXCHANGE_RATES.SEK_TO_GBP),
    };
}

// Loan calculator utilities
export interface LoanCalculation {
    monthlyPayment: number;
    totalAmount: number;
    totalInterest: number;
    months: number;
    interestRate: number;
}

export function calculateMonthlyLoan(
    principal: number,
    annualInterestRate: number = 4.99, // 4.99% default
    loanTermMonths: number = 60 // 5 years default
): LoanCalculation {
    const monthlyRate = annualInterestRate / 100 / 12;
    const monthlyPayment =
        (principal * monthlyRate * Math.pow(1 + monthlyRate, loanTermMonths)) /
        (Math.pow(1 + monthlyRate, loanTermMonths) - 1);

    const totalAmount = monthlyPayment * loanTermMonths;
    const totalInterest = totalAmount - principal;

    return {
        monthlyPayment: Math.round(monthlyPayment),
        totalAmount: Math.round(totalAmount),
        totalInterest: Math.round(totalInterest),
        months: loanTermMonths,
        interestRate: annualInterestRate,
    };
}

// Calculate VAT
export function calculateVAT(amount: number, vatRate: number = 25): { withVAT: number; withoutVAT: number; vatAmount: number } {
    const withVAT = amount;
    const withoutVAT = Math.round(amount / (1 + vatRate / 100));
    const vatAmount = withVAT - withoutVAT;

    return {
        withVAT,
        withoutVAT,
        vatAmount,
    };
}

// Format price comparison percentage
export function calculateSavingsPercentage(currentPrice: number, dealershipPrice: number): number {
    if (!dealershipPrice || dealershipPrice === 0) return 0;
    return Math.round(((dealershipPrice - currentPrice) / dealershipPrice) * 100);
}

// Status badge utilities
export type StatusBadge = 'New' | 'Trending' | 'Ending Soon' | 'Certified' | 'Certified Plus' | 'Low Mileage' | 'Reserve Met';

export function generateAutoBadges(auction: {
    createdAt: Date;
    endTime: Date;
    certified?: boolean;
    certifiedPlus?: boolean;
    reserveMet: boolean;
    vehicle: {
        mileage: number;
        year: number;
    };
}): StatusBadge[] {
    const badges: StatusBadge[] = [];
    const now = new Date();

    // New - listed in last 48 hours
    const hoursSinceCreated = (now.getTime() - new Date(auction.createdAt).getTime()) / (1000 * 60 * 60);
    if (hoursSinceCreated < 48) {
        badges.push('New');
    }

    // Ending Soon - less than 24 hours remaining
    const hoursRemaining = (new Date(auction.endTime).getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursRemaining > 0 && hoursRemaining < 24) {
        badges.push('Ending Soon');
    }

    // Certification
    if (auction.certifiedPlus) {
        badges.push('Certified Plus');
    } else if (auction.certified) {
        badges.push('Certified');
    }

    // Low Mileage - less than 30,000 km
    if (auction.vehicle.mileage < 30000) {
        badges.push('Low Mileage');
    }

    // Reserve Met
    if (auction.reserveMet) {
        badges.push('Reserve Met');
    }

    return badges;
}
