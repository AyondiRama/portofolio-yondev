import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getActiveLocale, localeTag, type Locale } from '@/lib/i18n';

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

export function formatDate(
    dateString: string | null | undefined,
    locale: Locale = getActiveLocale(),
): string {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat(localeTag(locale), {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        }).format(date);
    } catch {
        return dateString;
    }
}

export function formatMonthYear(
    dateString: string | null | undefined,
    locale: Locale = getActiveLocale(),
): string {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat(localeTag(locale), {
            year: 'numeric',
            month: 'long',
        }).format(date);
    } catch {
        return dateString;
    }
}

export function formatBytes(bytes: number, decimals: number = 2): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function truncateText(text: string, maxLength: number = 100): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
}

export const WHATSAPP_DISPLAY_PHONE = '+62 813-5350-2244';

const DEFAULT_WHATSAPP_DIGITS = '6281353502244';

export function buildWhatsAppUrl(phone?: string | null): string {
    const digits = phone?.replace(/\D+/g, '') || DEFAULT_WHATSAPP_DIGITS;
    return `https://wa.me/${digits}`;
}
