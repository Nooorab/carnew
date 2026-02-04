import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes with clsx and tailwind-merge
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format price in Syrian Pounds (SYP)
 */
export function formatPrice(amount: number, locale: 'ar' | 'en' = 'en'): string {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-SY' : 'en-US', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
  
  return locale === 'ar' ? `${formatted} ل.س` : `SYP ${formatted}`;
}

/**
 * Format date based on locale
 */
export function formatDate(date: Date | string, locale: 'ar' | 'en' = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-SY' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date | string, locale: 'ar' | 'en' = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  
  const rtf = new Intl.RelativeTimeFormat(locale === 'ar' ? 'ar' : 'en', { numeric: 'auto' });
  
  if (diffInSeconds < 60) return rtf.format(-diffInSeconds, 'seconds');
  if (diffInSeconds < 3600) return rtf.format(-Math.floor(diffInSeconds / 60), 'minutes');
  if (diffInSeconds < 86400) return rtf.format(-Math.floor(diffInSeconds / 3600), 'hours');
  if (diffInSeconds < 604800) return rtf.format(-Math.floor(diffInSeconds / 86400), 'days');
  return formatDate(d, locale);
}

/**
 * Format countdown timer
 */
export function formatCountdown(endTime: Date | string): { days: number; hours: number; minutes: number; seconds: number; isUrgent: boolean } {
  const end = typeof endTime === 'string' ? new Date(endTime) : endTime;
  const now = new Date();
  const diff = Math.max(0, end.getTime() - now.getTime());
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
  // Urgent if less than 5 minutes remaining
  const isUrgent = diff < 5 * 60 * 1000;
  
  return { days, hours, minutes, seconds, isUrgent };
}

/**
 * Format odometer reading
 */
export function formatMileage(km: number, locale: 'ar' | 'en' = 'en'): string {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-SY' : 'en-US').format(km);
  return locale === 'ar' ? `${formatted} كم` : `${formatted} km`;
}

/**
 * Calculate bid increment based on current price
 */
export function getBidIncrement(currentBid: number): number {
  if (currentBid < 1_000_000) return 5_000;
  if (currentBid < 5_000_000) return 10_000;
  return 25_000;
}

/**
 * Get minimum next bid amount
 */
export function getMinimumBid(currentBid: number): number {
  return currentBid + getBidIncrement(currentBid);
}

/**
 * Slugify text for URLs
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length).trim() + '...';
}

/**
 * Generate random ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Get condition label from grade
 */
export function getConditionLabel(grade: 'excellent' | 'good' | 'fair' | 'poor', locale: 'ar' | 'en' = 'en'): string {
  const labels = {
    excellent: { ar: 'ممتاز', en: 'Excellent' },
    good: { ar: 'جيد', en: 'Good' },
    fair: { ar: 'مقبول', en: 'Fair' },
    poor: { ar: 'ضعيف', en: 'Poor' },
  };
  return labels[grade][locale];
}

/**
 * Get tire condition from tread depth (mm)
 */
export function getTireCondition(treadDepth: number): 'excellent' | 'good' | 'fair' | 'poor' {
  if (treadDepth >= 6) return 'excellent';
  if (treadDepth >= 4) return 'good';
  if (treadDepth >= 2) return 'fair';
  return 'poor';
}
