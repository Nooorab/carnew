'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    Search,
    ClipboardCheck,
    Gavel,
    CreditCard,
    Truck,
    Shield,
    ArrowRight,
    ArrowLeft,
    FileText,
    HelpCircle,
    Phone
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function HowItWorksPage() {
    const { t, language, direction } = useLanguage();
    const Arrow = direction === 'rtl' ? ArrowLeft : ArrowRight;

    const buyingSteps = [
        {
            icon: Search,
            title: language === 'ar' ? 'ابحث عن مركبتك' : 'Find Your Vehicle',
            description: language === 'ar'
                ? 'تصفح آلاف المركبات المفحوصة واستخدم الفلاتر للعثور على المركبة المثالية لك'
                : 'Browse thousands of inspected vehicles and use filters to find your perfect match',
        },
        {
            icon: ClipboardCheck,
            title: language === 'ar' ? 'راجع تقرير الفحص' : 'Review Inspection Report',
            description: language === 'ar'
                ? 'كل مركبة تأتي مع تقرير فحص شامل من 170 نقطة يكشف حالتها الحقيقية'
                : 'Every vehicle comes with a comprehensive 170-point inspection report revealing its true condition',
        },
        {
            icon: Gavel,
            title: language === 'ar' ? 'قدم مزايدتك' : 'Place Your Bid',
            description: language === 'ar'
                ? 'زايد بثقة مع نظام المزايدة التلقائية. لا داعي للمراقبة المستمرة'
                : "Bid with confidence using our auto-bid system. No need to constantly monitor",
        },
        {
            icon: CreditCard,
            title: language === 'ar' ? 'ادفع بأمان' : 'Pay Securely',
            description: language === 'ar'
                ? 'خيارات دفع متعددة تشمل التحويل البنكي والتمويل'
                : 'Multiple payment options including bank transfer and financing',
        },
        {
            icon: Truck,
            title: language === 'ar' ? 'استلم مركبتك' : 'Get Your Vehicle',
            description: language === 'ar'
                ? 'اختر بين الاستلام من مرافقنا أو التوصيل لباب منزلك'
                : 'Choose between pickup from our facilities or home delivery',
        },
    ];

    const sellingSteps = [
        {
            icon: FileText,
            title: language === 'ar' ? 'أرسل معلومات مركبتك' : 'Submit Your Vehicle Info',
            description: language === 'ar'
                ? 'أدخل تفاصيل مركبتك وحمّل الصور. العملية تستغرق دقائق فقط'
                : 'Enter your vehicle details and upload photos. The process takes just minutes',
        },
        {
            icon: ClipboardCheck,
            title: language === 'ar' ? 'الفحص المهني' : 'Professional Inspection',
            description: language === 'ar'
                ? 'يقوم فريقنا بفحص مركبتك في 170 نقطة لتقديم تقرير شفاف للمشترين'
                : 'Our team inspects your vehicle at 170 points to provide transparent reports to buyers',
        },
        {
            icon: Gavel,
            title: language === 'ar' ? 'المزاد المباشر' : 'Live Auction',
            description: language === 'ar'
                ? 'مركبتك تُعرض للمزايدة أمام آلاف المشترين المهتمين'
                : 'Your vehicle is listed for bidding to thousands of interested buyers',
        },
        {
            icon: CreditCard,
            title: language === 'ar' ? 'استلم الدفعة' : 'Get Paid',
            description: language === 'ar'
                ? 'تحويل سريع لحسابك البنكي بعد إتمام البيع'
                : 'Fast transfer to your bank account after the sale is complete',
        },
    ];

    const faqs = [
        {
            question: language === 'ar' ? 'هل المركبات مضمونة؟' : 'Are the vehicles guaranteed?',
            answer: language === 'ar'
                ? 'نعم، جميع المركبات المباعة عبر منصتنا تأتي مع ضمان شامل وحق الإرجاع خلال فترة محددة'
                : 'Yes, all vehicles sold through our platform come with comprehensive warranty and return rights for a specified period',
        },
        {
            question: language === 'ar' ? 'كيف يعمل نظام المزايدة التلقائية؟' : 'How does the auto-bid system work?',
            answer: language === 'ar'
                ? 'حدد أقصى مبلغ ترغب بدفعه، وسيقوم النظام بالمزايدة تلقائياً نيابة عنك حتى هذا المبلغ'
                : 'Set your maximum amount, and the system will automatically bid on your behalf up to that amount',
        },
        {
            question: language === 'ar' ? 'ما هي رسوم البيع؟' : 'What are the selling fees?',
            answer: language === 'ar'
                ? 'نأخذ نسبة صغيرة من سعر البيع النهائي. لا توجد رسوم مخفية'
                : 'We take a small percentage of the final sale price. No hidden fees',
        },
        {
            question: language === 'ar' ? 'كم يستغرق الفحص؟' : 'How long does inspection take?',
            answer: language === 'ar'
                ? 'يستغرق الفحص الشامل حوالي 2-3 ساعات ويتم نشر التقرير خلال 24 ساعة'
                : 'The comprehensive inspection takes about 2-3 hours and the report is published within 24 hours',
        },
    ];

    const guarantees = [
        {
            icon: Shield,
            title: language === 'ar' ? 'حماية المشتري' : 'Buyer Protection',
            description: language === 'ar' ? 'ضمان شامل على جميع المركبات' : 'Comprehensive warranty on all vehicles',
        },
        {
            icon: ClipboardCheck,
            title: language === 'ar' ? 'فحص موثوق' : 'Trusted Inspection',
            description: language === 'ar' ? '170 نقطة فحص من خبراء معتمدين' : '170-point inspection by certified experts',
        },
        {
            icon: CreditCard,
            title: language === 'ar' ? 'دفع آمن' : 'Secure Payment',
            description: language === 'ar' ? 'معاملات مؤمنة ومحمية' : 'Secured and protected transactions',
        },
    ];

    return (
        <div className="min-h-screen">
            {/* Hero */}
            <section className="bg-gradient-to-br from-primary-800 to-primary-900 text-white py-20">
                <div className="container-app text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="text-4xl lg:text-5xl font-bold mb-4">
                            {t('navigation.howItWorks')}
                        </h1>
                        <p className="text-xl text-white/80 max-w-2xl mx-auto">
                            {language === 'ar'
                                ? 'اكتشف كيف تجعل منصتنا شراء وبيع المركبات سهلاً وآمناً'
                                : 'Discover how our platform makes buying and selling vehicles easy and secure'}
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Buying Steps */}
            <section className="py-20 bg-white">
                <div className="container-app">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">
                            {language === 'ar' ? 'كيف تشتري مركبة' : 'How to Buy a Vehicle'}
                        </h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">
                            {language === 'ar'
                                ? 'خمس خطوات بسيطة للحصول على مركبتك المثالية'
                                : 'Five simple steps to get your perfect vehicle'}
                        </p>
                    </div>

                    <div className="relative">
                        {/* Connection Line */}
                        <div className="hidden lg:block absolute top-20 start-0 end-0 h-0.5 bg-gray-200" />

                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8">
                            {buyingSteps.map((step, index) => (
                                <motion.div
                                    key={step.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    viewport={{ once: true }}
                                    className="relative text-center"
                                >
                                    <div className="relative z-10 w-16 h-16 rounded-2xl bg-primary-600 text-white flex items-center justify-center mx-auto mb-6">
                                        <step.icon className="w-7 h-7" />
                                        <span className="absolute -top-2 -end-2 w-6 h-6 rounded-full bg-accent-500 text-white text-xs font-bold flex items-center justify-center">
                                            {index + 1}
                                        </span>
                                    </div>
                                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{step.title}</h3>
                                    <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    <div className="text-center mt-12">
                        <Link href="/auctions" className="btn btn-primary py-3 px-8 text-base">
                            {t('hero.exploreButton')}
                            <Arrow className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Selling Steps */}
            <section className="py-20 bg-gray-50">
                <div className="container-app">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">
                            {language === 'ar' ? 'كيف تبيع مركبتك' : 'How to Sell Your Vehicle'}
                        </h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">
                            {language === 'ar'
                                ? 'أربع خطوات للحصول على أفضل سعر لمركبتك'
                                : 'Four steps to get the best price for your vehicle'}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {sellingSteps.map((step, index) => (
                            <motion.div
                                key={step.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="card p-6 hover-lift"
                            >
                                <div className="w-14 h-14 rounded-xl bg-accent-100 text-accent-600 flex items-center justify-center mb-4">
                                    <step.icon className="w-7 h-7" />
                                </div>
                                <div className="text-sm font-medium text-accent-600 mb-2">
                                    {language === 'ar' ? `الخطوة ${index + 1}` : `Step ${index + 1}`}
                                </div>
                                <h3 className="font-semibold text-lg text-gray-900 mb-2">{step.title}</h3>
                                <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
                            </motion.div>
                        ))}
                    </div>

                    <div className="text-center mt-12">
                        <Link href="/sell" className="btn btn-accent py-3 px-8 text-base">
                            {t('seller.getStarted')}
                            <Arrow className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Guarantees */}
            <section className="py-16 bg-primary-900 text-white">
                <div className="container-app">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {guarantees.map((item, index) => (
                            <motion.div
                                key={item.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-4">
                                    <item.icon className="w-8 h-8" />
                                </div>
                                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                                <p className="text-white/70">{item.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQs */}
            <section className="py-20 bg-white">
                <div className="container-app max-w-3xl">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">
                            {language === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
                        </h2>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="card p-6"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <HelpCircle className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-2">{faq.question}</h3>
                                        <p className="text-gray-500">{faq.answer}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact CTA */}
            <section className="py-16 bg-gray-50">
                <div className="container-app text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        {language === 'ar' ? 'لديك أسئلة أخرى؟' : 'Have More Questions?'}
                    </h2>
                    <p className="text-gray-500 mb-8">
                        {language === 'ar' ? 'فريق الدعم جاهز لمساعدتك' : 'Our support team is ready to help'}
                    </p>
                    <Link href="/contact" className="btn btn-outline py-3 px-8">
                        <Phone className="w-5 h-5" />
                        {t('footer.contact')}
                    </Link>
                </div>
            </section>
        </div>
    );
}
