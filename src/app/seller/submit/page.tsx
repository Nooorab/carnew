'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { useAuth } from '@/lib/auth-context';
import {
    Car,
    ChevronRight,
    ChevronLeft,
    Check,
    Upload,
    Camera,
    Info,
    Loader2,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react';

const steps = [
    { id: 1, labelEn: 'Vehicle Info', labelAr: 'معلومات المركبة' },
    { id: 2, labelEn: 'Details', labelAr: 'التفاصيل' },
    { id: 3, labelEn: 'Photos', labelAr: 'الصور' },
    { id: 4, labelEn: 'Confirm', labelAr: 'التأكيد' },
];

const makes = ['Toyota', 'Honda', 'BMW', 'Mercedes-Benz', 'Audi', 'Volkswagen', 'Hyundai', 'Kia', 'Mazda', 'Nissan', 'Volvo', 'Tesla'];
const fuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'Plugin Hybrid'];
const transmissions = ['Automatic', 'Manual'];
const bodyTypes = ['Sedan', 'SUV', 'Hatchback', 'Wagon', 'Coupe', 'Convertible', 'Pickup', 'Van'];

export default function SubmitVehiclePage() {
    const { language, direction } = useLanguage();
    const { user, isLoading: authLoading, isAuthenticated } = useAuth();
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        make: '',
        model: '',
        year: '',
        mileage: '',
        fuelType: '',
        transmission: '',
        bodyType: '',
        color: '',
        vin: '',
        regNumber: '',
        description: '',
        expectedPrice: '',
        photos: [] as string[],
    });

    // Redirect if not authenticated
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.push('/auth/login?redirect=/seller/submit');
        }
    }, [authLoading, isAuthenticated, router]);

    const updateField = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        setError('');
    };

    const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 4));
    const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

    const handleSubmit = async () => {
        // Validate required fields
        if (!formData.make || !formData.model || !formData.year || !formData.mileage) {
            setError(language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields');
            return;
        }

        if (!formData.vin || formData.vin.length !== 17) {
            setError(language === 'ar' ? 'رقم الهيكل يجب أن يكون 17 حرف' : 'VIN must be exactly 17 characters');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const response = await fetch('/api/vehicles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    make: formData.make,
                    model: formData.model,
                    year: parseInt(formData.year),
                    mileage: parseInt(formData.mileage),
                    vin: formData.vin.toUpperCase(),
                    fuelType: formData.fuelType || 'Petrol',
                    transmission: formData.transmission || 'Automatic',
                    power: '200 hp', // Default
                    color: formData.color || 'White',
                    bodyType: formData.bodyType || 'Sedan',
                    regNumber: formData.regNumber,
                    equipment: [],
                    images: formData.photos,
                }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setSuccess(true);
            } else {
                setError(data.error || (language === 'ar' ? 'حدث خطأ أثناء الإرسال' : 'Submission failed'));
            }
        } catch {
            setError(language === 'ar' ? 'خطأ في الشبكة' : 'Network error');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Show success screen
    if (success) {
        return (
            <div className="max-w-2xl mx-auto text-center py-12">
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-4">
                    {language === 'ar' ? 'تم إرسال طلبك بنجاح!' : 'Submission Successful!'}
                </h1>
                <p className="text-neutral-400 mb-8">
                    {language === 'ar'
                        ? 'سنراجع طلبك ونتواصل معك خلال 24 ساعة لترتيب موعد الفحص.'
                        : 'We will review your submission and contact you within 24 hours to schedule an inspection.'}
                </p>
                <button
                    onClick={() => router.push('/seller')}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl"
                >
                    {language === 'ar' ? 'العودة للوحة التحكم' : 'Back to Dashboard'}
                </button>
            </div>
        );
    }

    // Show loading while checking auth
    if (authLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-white">
                    {language === 'ar' ? 'بيع مركبتك' : 'Sell Your Vehicle'}
                </h1>
                <p className="text-neutral-400 mt-1">
                    {language === 'ar' ? 'أكمل المعلومات للحصول على تقييم مجاني' : 'Complete the details to get a free valuation'}
                </p>
            </div>

            {/* Progress steps */}
            <div className="flex items-center justify-between">
                {steps.map((step, index) => (
                    <React.Fragment key={step.id}>
                        <div className="flex items-center gap-3">
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step.id < currentStep
                                    ? 'bg-emerald-500 text-white'
                                    : step.id === currentStep
                                        ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500'
                                        : 'bg-neutral-800 text-neutral-500'
                                    }`}
                            >
                                {step.id < currentStep ? <Check className="w-5 h-5" /> : step.id}
                            </div>
                            <span
                                className={`hidden lg:block font-medium ${step.id <= currentStep ? 'text-white' : 'text-neutral-500'
                                    }`}
                            >
                                {language === 'ar' ? step.labelAr : step.labelEn}
                            </span>
                        </div>
                        {index < steps.length - 1 && (
                            <div className="flex-1 h-0.5 bg-neutral-800 mx-4">
                                <div
                                    className="h-full bg-emerald-500 transition-all"
                                    style={{ width: step.id < currentStep ? '100%' : '0%' }}
                                />
                            </div>
                        )}
                    </React.Fragment>
                ))}
            </div>

            {/* Error Display */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-300 text-sm">{error}</p>
                </div>
            )}

            {/* Form content */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl p-6">
                {/* Step 1: Vehicle Info */}
                {currentStep === 1 && (
                    <div className="space-y-6">
                        <h2 className="text-lg font-semibold text-white mb-4">
                            {language === 'ar' ? 'المعلومات الأساسية' : 'Basic Information'}
                        </h2>
                        <div className="grid lg:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'الماركة' : 'Make'}
                                </label>
                                <select
                                    value={formData.make}
                                    onChange={(e) => updateField('make', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                                >
                                    <option value="">{language === 'ar' ? 'اختر الماركة' : 'Select make'}</option>
                                    {makes.map((make) => (
                                        <option key={make} value={make}>{make}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'الموديل' : 'Model'}
                                </label>
                                <input
                                    type="text"
                                    value={formData.model}
                                    onChange={(e) => updateField('model', e.target.value)}
                                    placeholder={language === 'ar' ? 'مثال: كامري' : 'e.g., Camry'}
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'سنة الصنع' : 'Year'}
                                </label>
                                <input
                                    type="number"
                                    value={formData.year}
                                    onChange={(e) => updateField('year', e.target.value)}
                                    placeholder="2023"
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'المسافة المقطوعة (كم)' : 'Mileage (km)'}
                                </label>
                                <input
                                    type="number"
                                    value={formData.mileage}
                                    onChange={(e) => updateField('mileage', e.target.value)}
                                    placeholder="50000"
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: Details */}
                {currentStep === 2 && (
                    <div className="space-y-6">
                        <h2 className="text-lg font-semibold text-white mb-4">
                            {language === 'ar' ? 'تفاصيل إضافية' : 'Additional Details'}
                        </h2>
                        <div className="grid lg:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'نوع الوقود' : 'Fuel Type'}
                                </label>
                                <select
                                    value={formData.fuelType}
                                    onChange={(e) => updateField('fuelType', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                                >
                                    <option value="">{language === 'ar' ? 'اختر' : 'Select'}</option>
                                    {fuelTypes.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'ناقل الحركة' : 'Transmission'}
                                </label>
                                <select
                                    value={formData.transmission}
                                    onChange={(e) => updateField('transmission', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                                >
                                    <option value="">{language === 'ar' ? 'اختر' : 'Select'}</option>
                                    {transmissions.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'نوع الهيكل' : 'Body Type'}
                                </label>
                                <select
                                    value={formData.bodyType}
                                    onChange={(e) => updateField('bodyType', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500/50"
                                >
                                    <option value="">{language === 'ar' ? 'اختر' : 'Select'}</option>
                                    {bodyTypes.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'اللون' : 'Color'}
                                </label>
                                <input
                                    type="text"
                                    value={formData.color}
                                    onChange={(e) => updateField('color', e.target.value)}
                                    placeholder={language === 'ar' ? 'أبيض' : 'White'}
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    VIN ({language === 'ar' ? 'اختياري' : 'optional'})
                                </label>
                                <input
                                    type="text"
                                    value={formData.vin}
                                    onChange={(e) => updateField('vin', e.target.value)}
                                    placeholder="WBAJB9C51LB123456"
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50 font-mono"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-neutral-400 mb-1.5">
                                    {language === 'ar' ? 'السعر المتوقع' : 'Expected Price'}
                                </label>
                                <input
                                    type="number"
                                    value={formData.expectedPrice}
                                    onChange={(e) => updateField('expectedPrice', e.target.value)}
                                    placeholder="2000000"
                                    className="w-full px-4 py-2.5 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm text-neutral-400 mb-1.5">
                                {language === 'ar' ? 'وصف إضافي (اختياري)' : 'Additional Description (optional)'}
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => updateField('description', e.target.value)}
                                rows={4}
                                placeholder={language === 'ar' ? 'أي معلومات إضافية عن المركبة...' : 'Any additional information about the vehicle...'}
                                className="w-full px-4 py-3 bg-neutral-800 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50 resize-none"
                            />
                        </div>
                    </div>
                )}

                {/* Step 3: Photos */}
                {currentStep === 3 && (
                    <div className="space-y-6">
                        <h2 className="text-lg font-semibold text-white mb-4">
                            {language === 'ar' ? 'صور المركبة' : 'Vehicle Photos'}
                        </h2>

                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
                            <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                            <p className="text-blue-300 text-sm">
                                {language === 'ar'
                                    ? 'الصور ليست إلزامية الآن. سيقوم فريقنا بالتقاط صور احترافية عند استلام المركبة.'
                                    : 'Photos are optional now. Our team will take professional photos when we pick up your vehicle.'}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <button className="aspect-square bg-neutral-800 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-colors">
                                <Upload className="w-8 h-8 text-neutral-400" />
                                <span className="text-sm text-neutral-400">
                                    {language === 'ar' ? 'رفع صورة' : 'Upload'}
                                </span>
                            </button>
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="aspect-square bg-neutral-800/50 border border-white/10 rounded-xl flex items-center justify-center">
                                    <Camera className="w-8 h-8 text-neutral-700" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 4: Confirm */}
                {currentStep === 4 && (
                    <div className="space-y-6">
                        <h2 className="text-lg font-semibold text-white mb-4">
                            {language === 'ar' ? 'مراجعة وتأكيد' : 'Review & Confirm'}
                        </h2>

                        <div className="bg-neutral-800/50 rounded-xl p-4 space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl bg-neutral-700 flex items-center justify-center">
                                    <Car className="w-8 h-8 text-neutral-500" />
                                </div>
                                <div>
                                    <p className="text-xl font-semibold text-white">
                                        {formData.make} {formData.model} {formData.year}
                                    </p>
                                    <p className="text-neutral-400">
                                        {formData.mileage ? `${parseInt(formData.mileage).toLocaleString()} km` : '-'} •{' '}
                                        {formData.fuelType || '-'} • {formData.transmission || '-'}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                                <div>
                                    <p className="text-neutral-500 text-sm">{language === 'ar' ? 'نوع الهيكل' : 'Body Type'}</p>
                                    <p className="text-white">{formData.bodyType || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-neutral-500 text-sm">{language === 'ar' ? 'اللون' : 'Color'}</p>
                                    <p className="text-white">{formData.color || '-'}</p>
                                </div>
                                <div>
                                    <p className="text-neutral-500 text-sm">{language === 'ar' ? 'السعر المتوقع' : 'Expected Price'}</p>
                                    <p className="text-white">
                                        {formData.expectedPrice ? `${parseInt(formData.expectedPrice).toLocaleString()} SYP` : '-'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-neutral-500 text-sm">VIN</p>
                                    <p className="text-white font-mono">{formData.vin || '-'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
                            <h4 className="font-medium text-emerald-400 mb-2">
                                {language === 'ar' ? 'الخطوات التالية' : 'Next Steps'}
                            </h4>
                            <ol className="space-y-2 text-sm text-neutral-300">
                                <li>1. {language === 'ar' ? 'سنراجع طلبك خلال 24 ساعة' : 'We will review your submission within 24 hours'}</li>
                                <li>2. {language === 'ar' ? 'سنتواصل معك لترتيب استلام المركبة' : 'We will contact you to arrange vehicle pickup'}</li>
                                <li>3. {language === 'ar' ? 'بعد الفحص، ستُعرض مركبتك في المزاد' : 'After inspection, your vehicle will be listed for auction'}</li>
                            </ol>
                        </div>
                    </div>
                )}

                {/* Navigation buttons */}
                <div className="flex items-center justify-between pt-6 mt-6 border-t border-white/5">
                    <button
                        onClick={prevStep}
                        disabled={currentStep === 1}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-colors ${currentStep === 1
                            ? 'text-neutral-600 cursor-not-allowed'
                            : 'text-neutral-300 hover:bg-white/10'
                            }`}
                    >
                        <ChevronLeft className={`w-5 h-5 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                        {language === 'ar' ? 'السابق' : 'Previous'}
                    </button>

                    {currentStep < 4 ? (
                        <button
                            onClick={nextStep}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                        >
                            {language === 'ar' ? 'التالي' : 'Next'}
                            <ChevronRight className={`w-5 h-5 ${direction === 'rtl' ? 'rotate-180' : ''}`} />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    {language === 'ar' ? 'جاري الإرسال...' : 'Submitting...'}
                                </>
                            ) : (
                                <>
                                    <Check className="w-5 h-5" />
                                    {language === 'ar' ? 'إرسال الطلب' : 'Submit Request'}
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
