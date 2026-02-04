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
    User,
    Phone,
    Gavel,
    ArrowRight,
    ArrowLeft,
    Check,
    Loader2,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

// Password strength checker
function checkPasswordStrength(password: string): { score: number; feedback: string[] } {
    const feedback: string[] = [];
    let score = 0;

    if (password.length >= 8) score++;
    else feedback.push('At least 8 characters');

    if (/[A-Z]/.test(password)) score++;
    else feedback.push('One uppercase letter');

    if (/[a-z]/.test(password)) score++;
    else feedback.push('One lowercase letter');

    if (/[0-9]/.test(password)) score++;
    else feedback.push('One number');

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
    else feedback.push('One special character');

    return { score, feedback };
}

export default function RegisterPage() {
    const { t, language, direction } = useLanguage();
    const { register, isAuthenticated, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        termsAccepted: false,
    });

    const passwordStrength = checkPasswordStrength(formData.password);

    // Redirect if already logged in
    useEffect(() => {
        if (!authLoading && isAuthenticated) {
            router.push('/dashboard');
        }
    }, [authLoading, isAuthenticated, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError(language === 'ar' ? 'كلمات المرور غير متطابقة' : 'Passwords do not match');
            return;
        }

        if (passwordStrength.score < 4) {
            setError(language === 'ar' ? 'كلمة المرور ضعيفة جداً' : 'Password is too weak');
            return;
        }

        if (!formData.termsAccepted) {
            setError(language === 'ar' ? 'يجب الموافقة على الشروط والأحكام' : 'You must accept the terms and conditions');
            return;
        }

        setIsLoading(true);

        const result = await register({
            email: formData.email,
            password: formData.password,
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            phone: formData.phone || undefined,
        });

        if (result.success) {
            router.push('/dashboard');
        } else {
            setError(result.error || 'Registration failed');
            setIsLoading(false);
        }
    };

    const benefits = language === 'ar'
        ? [
            'المزايدة على آلاف المركبات',
            'حماية شاملة للمشتري',
            'تقارير فحص مفصلة',
            'خيارات توصيل مرنة',
        ]
        : [
            'Bid on thousands of vehicles',
            'Comprehensive buyer protection',
            'Detailed inspection reports',
            'Flexible delivery options',
        ];

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Benefits */}
            <div className="hidden lg:block lg:w-2/5 relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-900">
                    <div
                        className="absolute inset-0 opacity-20"
                        style={{
                            backgroundImage: `url('https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=1920')`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                        }}
                    />
                </div>
                <div className="absolute inset-0 flex items-center justify-center p-12">
                    <div className="text-white max-w-sm">
                        <h2 className="text-3xl font-bold mb-6">
                            {language === 'ar' ? 'انضم إلى مجتمعنا' : 'Join Our Community'}
                        </h2>
                        <ul className="space-y-4">
                            {benefits.map((benefit, index) => (
                                <li key={index} className="flex items-center gap-3">
                                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                                        <Check className="w-4 h-4" />
                                    </div>
                                    <span className="text-white/90">{benefit}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-lg"
                >
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 mb-8">
                        <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                            <Gavel className="w-6 h-6 text-white" />
                        </div>
                        <span className="font-bold text-xl text-gray-900">{t('common.siteName')}</span>
                    </Link>

                    {/* Title */}
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('auth.registerTitle')}</h1>
                    <p className="text-gray-500 mb-8">{t('auth.registerSubtitle')}</p>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                            <p className="text-red-700 text-sm">{error}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Name Row */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    {t('auth.firstName')}
                                </label>
                                <div className="relative">
                                    <User className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className="input ps-12"
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    {t('auth.lastName')}
                                </label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    className="input"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('auth.email')}
                            </label>
                            <div className="relative">
                                <Mail className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input ps-12"
                                    placeholder="email@example.com"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('auth.phone')}
                            </label>
                            <div className="relative">
                                <Phone className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="input ps-12"
                                    placeholder="+963 xxx xxx xxx"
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
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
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

                            {/* Password Strength Indicator */}
                            {formData.password && (
                                <div className="mt-2">
                                    <div className="flex gap-1 mb-1">
                                        {[1, 2, 3, 4, 5].map((level) => (
                                            <div
                                                key={level}
                                                className={cn(
                                                    "h-1.5 flex-1 rounded-full transition-colors",
                                                    passwordStrength.score >= level
                                                        ? passwordStrength.score >= 4 ? "bg-green-500" : passwordStrength.score >= 3 ? "bg-yellow-500" : "bg-red-500"
                                                        : "bg-gray-200"
                                                )}
                                            />
                                        ))}
                                    </div>
                                    {passwordStrength.feedback.length > 0 && (
                                        <p className="text-xs text-gray-500">
                                            {language === 'ar' ? 'مطلوب: ' : 'Need: '}{passwordStrength.feedback.join(', ')}
                                        </p>
                                    )}
                                    {passwordStrength.score >= 4 && (
                                        <p className="text-xs text-green-600 flex items-center gap-1">
                                            <CheckCircle2 className="w-3 h-3" />
                                            {language === 'ar' ? 'كلمة مرور قوية' : 'Strong password'}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                {t('auth.confirmPassword')}
                            </label>
                            <div className="relative">
                                <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className={cn(
                                        "input ps-12",
                                        formData.confirmPassword && formData.password !== formData.confirmPassword && "border-red-500"
                                    )}
                                    placeholder="••••••••"
                                    required
                                    disabled={isLoading}
                                />
                                {formData.confirmPassword && formData.password === formData.confirmPassword && (
                                    <CheckCircle2 className="absolute end-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                                )}
                            </div>
                        </div>

                        {/* Terms */}
                        <label className="flex items-start gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                name="termsAccepted"
                                checked={formData.termsAccepted}
                                onChange={handleChange}
                                className="w-5 h-5 mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                required
                                disabled={isLoading}
                            />
                            <span className="text-sm text-gray-600">
                                {t('auth.termsAccept')}{' '}
                                <Link href="/terms" className="text-primary-600 hover:text-primary-700">
                                    {t('auth.termsLink')}
                                </Link>
                                {' '}{language === 'ar' ? 'و' : 'and'}{' '}
                                <Link href="/privacy" className="text-primary-600 hover:text-primary-700">
                                    {t('auth.privacyLink')}
                                </Link>
                            </span>
                        </label>

                        {/* Submit */}
                        <button
                            type="submit"
                            className="btn btn-primary w-full py-3 text-base flex items-center justify-center gap-2"
                            disabled={isLoading || passwordStrength.score < 4}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    {language === 'ar' ? 'جاري إنشاء الحساب...' : 'Creating account...'}
                                </>
                            ) : (
                                <>
                                    {t('common.register')}
                                    <Arrow className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Login Link */}
                    <p className="mt-8 text-center text-gray-500">
                        {t('auth.hasAccount')}{' '}
                        <Link href="/auth/login" className="text-primary-600 font-medium hover:text-primary-700">
                            {t('common.login')}
                        </Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
