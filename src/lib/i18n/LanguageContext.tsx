'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import arTranslations from './ar.json';
import enTranslations from './en.json';

export type Language = 'ar' | 'en';
export type Direction = 'rtl' | 'ltr';

type TranslationValue = string | { [key: string]: TranslationValue };
type Translations = { [key: string]: TranslationValue };

interface LanguageContextType {
    language: Language;
    direction: Direction;
    setLanguage: (lang: Language) => void;
    toggleLanguage: () => void;
    t: (key: string, params?: Record<string, string | number>) => string;
}

const translations: Record<Language, Translations> = {
    ar: arTranslations as Translations,
    en: enTranslations as Translations,
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function getNestedValue(obj: Translations, path: string): string {
    const keys = path.split('.');
    let current: TranslationValue = obj;

    for (const key of keys) {
        if (typeof current === 'object' && current !== null && key in current) {
            current = current[key];
        } else {
            return path; // Return key if not found
        }
    }

    return typeof current === 'string' ? current : path;
}

function interpolate(template: string, params: Record<string, string | number>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
        return params[key]?.toString() ?? `{{${key}}}`;
    });
}

export function LanguageProvider({ children }: { children: ReactNode }) {
    // Initialize language from localStorage (lazy initializer)
    const [language, setLanguageState] = useState<Language>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('language') as Language | null;
            if (saved && (saved === 'ar' || saved === 'en')) {
                return saved;
            }
        }
        return 'ar';
    });
    const direction: Direction = language === 'ar' ? 'rtl' : 'ltr';

    // Update document direction and lang
    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.dir = direction;
            document.documentElement.lang = language;
        }
    }, [language, direction]);

    const setLanguage = useCallback((lang: Language) => {
        setLanguageState(lang);
        if (typeof window !== 'undefined') {
            localStorage.setItem('language', lang);
        }
    }, []);

    const toggleLanguage = useCallback(() => {
        setLanguage(language === 'ar' ? 'en' : 'ar');
    }, [language, setLanguage]);

    const t = useCallback((key: string, params?: Record<string, string | number>): string => {
        const value = getNestedValue(translations[language], key);
        if (params) {
            return interpolate(value, params);
        }
        return value;
    }, [language]);

    return (
        <LanguageContext.Provider value={{ language, direction, setLanguage, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}

// Hook for direction-aware styles
export function useDirectionalStyles() {
    const { direction } = useLanguage();

    return {
        isRTL: direction === 'rtl',
        startClass: direction === 'rtl' ? 'right-0' : 'left-0',
        endClass: direction === 'rtl' ? 'left-0' : 'right-0',
        marginStart: (value: string) => direction === 'rtl' ? `mr-${value}` : `ml-${value}`,
        marginEnd: (value: string) => direction === 'rtl' ? `ml-${value}` : `mr-${value}`,
        paddingStart: (value: string) => direction === 'rtl' ? `pr-${value}` : `pl-${value}`,
        paddingEnd: (value: string) => direction === 'rtl' ? `pl-${value}` : `pr-${value}`,
        textAlign: direction === 'rtl' ? 'text-right' : 'text-left',
        flexDirection: direction === 'rtl' ? 'flex-row-reverse' : 'flex-row',
    };
}
