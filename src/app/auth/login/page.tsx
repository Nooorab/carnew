'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    Gavel,
    ArrowRight,
    ArrowLeft,
    Loader2,
    AlertCircle,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
    const { t, language, direction } = useLanguage();
    const { login, isAuthenticated, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // Redirect if already logged in
    useEffect(() => {
        if (!authLoading && isAuthenticated) {
            router.push('/dashboard');
        }
    }, [authLoading, isAuthenticated, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const result = await login(email, password);

        if (result.success) {
            router.push('/dashboard');
        } else {
            setError(result.error || 'Login failed');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md"
                >
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 mb-8">
                        <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                            <Gavel className="w-6 h-6 text-white" />
                        </div>
                        <span className="font-bold text-xl text-gray-900">{t('common.siteName')}</span>
                    </Link>

                    {/* Title */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('auth.loginTitle')}</h1>
                    <p className="text-gray-500 mb-8">{t('auth.loginSubtitle')}</p>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                            <p className="text-red-700 text-sm">{error}</p>
                        </div>
                    )}

                    {/* Demo Credentials */}
                    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                        <p className="text-blue-800 text-sm font-medium mb-2">
                            {language === 'ar' ? 'حسابات تجريبية:' : 'Test accounts:'}
                        </p>
                        <div className="text-blue-700 text-xs space-y-1">
                            <p>Admin: admin@syauction.com</p>
                            <p>Buyer: buyer1@example.com</p>
                            <p className="text-blue-600">{language === 'ar' ? 'كلمة المرور: Password123!' : 'Password: Password123!'}</p>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('auth.email')}
                            </label>
                            <div className="relative">
                                <Mail className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="input ps-12"
                                    placeholder="email@example.com"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('auth.password')}
                            </label>
                            <div className="relative">
                                <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input ps-12 pe-12"
                                    placeholder="••••••••"
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute end-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* Remember & Forgot */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                />
                                <span className="text-sm text-gray-600">{t('auth.rememberMe')}</span>
                            </label>
                            <Link href="/auth/forgot-password" className="text-sm text-primary-600 hover:text-primary-700">
                                {t('auth.forgotPassword')}
                            </Link>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            className="btn btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    {language === 'ar' ? 'جاري التسجيل...' : 'Signing in...'}
                                </>
                            ) : (
                                <>
                                    {t('common.login')}
                                    <Arrow className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Register Link */}
                    <p className="mt-8 text-center text-gray-500">
                        {t('auth.noAccount')}{' '}
                        <Link href="/auth/register" className="text-primary-600 font-medium hover:text-primary-700">
                            {t('common.register')}
                        </Link>
                    </p>
                </motion.div>
            </div>

            {/* Right Side - Image */}
            <div className="hidden lg:block lg:w-1/2 relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-900">
                    <div
                        className="absolute inset-0 opacity-20"
                        style={{
                            backgroundImage: `url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920')`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                        }}
                    />
                </div>
                <div className="absolute inset-0 flex items-center justify-center p-12">
                    <div className="text-center text-white max-w-md">
                        <h2 className="text-3xl font-bold mb-4">
                            {language === 'ar' ? 'مرحباً بعودتك' : 'Welcome Back'}
                        </h2>
                        <p className="text-white/80 text-lg">
                            {language === 'ar'
                                ? 'سجل دخولك للمزايدة على مركباتك المفضلة والوصول إلى لوحة التحكم الخاصة بك'
                                : 'Sign in to bid on your favorite vehicles and access your dashboard'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
