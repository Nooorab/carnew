'use client';

import { ReactNode } from 'react';
import { LanguageProvider } from '@/lib/i18n';
import { AuthProvider } from '@/lib/auth-context';
import { ToastProvider } from '@/components/ui/toast';
import { Header, Footer } from '@/components/layout';

export function Providers({ children }: { children: ReactNode }) {
    return (
        <AuthProvider>
            <LanguageProvider>
                <ToastProvider>
                    <Header />
                    <main className="flex-1">
                        {children}
                    </main>
                    <Footer />
                </ToastProvider>
            </LanguageProvider>
        </AuthProvider>
    );
}
