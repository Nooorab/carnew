'use client';

import React, { useState, useMemo } from 'react';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/utils';
import { Calculator, Info, ChevronDown, Percent } from 'lucide-react';

interface FinancingCalculatorProps {
    vehiclePrice: number;
    defaultInterestRate?: number;
    defaultTermMonths?: number;
    defaultDownPaymentPercent?: number;
}

export function FinancingCalculator({
    vehiclePrice,
    defaultInterestRate = 8.29,
    defaultTermMonths = 60,
    defaultDownPaymentPercent = 20,
}: FinancingCalculatorProps) {
    const { language } = useLanguage();
    const [downPaymentPercent, setDownPaymentPercent] = useState(defaultDownPaymentPercent);
    const [termMonths, setTermMonths] = useState(defaultTermMonths);
    const [interestRate, setInterestRate] = useState(defaultInterestRate);
    const [includeResidual, setIncludeResidual] = useState(false);
    const [residualPercent, setResidualPercent] = useState(20);
    const [isExpanded, setIsExpanded] = useState(false);

    // Calculate monthly payment
    const calculation = useMemo(() => {
        const downPayment = vehiclePrice * (downPaymentPercent / 100);
        const residualValue = includeResidual ? vehiclePrice * (residualPercent / 100) : 0;
        const loanAmount = vehiclePrice - downPayment - residualValue;

        // Monthly interest rate
        const monthlyRate = interestRate / 100 / 12;

        // Monthly payment using amortization formula
        let monthlyPayment: number;
        if (monthlyRate === 0) {
            monthlyPayment = loanAmount / termMonths;
        } else {
            monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
                (Math.pow(1 + monthlyRate, termMonths) - 1);
        }

        const totalPayment = monthlyPayment * termMonths + downPayment + residualValue;
        const totalInterest = totalPayment - vehiclePrice;

        return {
            downPayment,
            loanAmount,
            monthlyPayment: Math.round(monthlyPayment),
            totalPayment: Math.round(totalPayment),
            totalInterest: Math.round(totalInterest),
            residualValue,
        };
    }, [vehiclePrice, downPaymentPercent, termMonths, interestRate, includeResidual, residualPercent]);

    const termOptions = [24, 36, 48, 60, 72, 84];

    return (
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <Calculator className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                        <p className="text-sm text-neutral-400">
                            {language === 'ar' ? 'مع قرض السيارة من' : 'Med billån från'}
                        </p>
                        <p className="text-xl font-bold text-white">
                            {calculation.monthlyPayment.toLocaleString()} {language === 'ar' ? 'ل.س/شهر' : 'SYP/månad'}
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-2 text-neutral-400 hover:text-white transition-colors"
                >
                    <ChevronDown className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
            </div>

            {/* Expanded calculator */}
            {isExpanded && (
                <div className="p-4 pt-0 space-y-4 border-t border-blue-500/20">
                    {/* Down payment slider */}
                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-neutral-400">
                                {language === 'ar' ? 'الدفعة الأولى' : 'Kontantinsats'}
                            </span>
                            <span className="text-white font-medium">
                                {downPaymentPercent}% ({formatPrice(calculation.downPayment, language as 'ar' | 'en')})
                            </span>
                        </div>
                        <input
                            type="range"
                            min={10}
                            max={50}
                            step={5}
                            value={downPaymentPercent}
                            onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                            className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                    </div>

                    {/* Term selection */}
                    <div>
                        <p className="text-sm text-neutral-400 mb-2">
                            {language === 'ar' ? 'مدة القرض' : 'Lånetid'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {termOptions.map((months) => (
                                <button
                                    key={months}
                                    onClick={() => setTermMonths(months)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${termMonths === months
                                            ? 'bg-blue-500 text-white'
                                            : 'bg-neutral-800 text-neutral-400 hover:text-white'
                                        }`}
                                >
                                    {months} {language === 'ar' ? 'شهر' : 'mån'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Interest rate */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Percent className="w-4 h-4 text-neutral-500" />
                            <span className="text-sm text-neutral-400">
                                {language === 'ar' ? 'معدل الفائدة' : 'Ränta'}
                            </span>
                        </div>
                        <input
                            type="number"
                            value={interestRate}
                            onChange={(e) => setInterestRate(Number(e.target.value))}
                            step={0.1}
                            min={0}
                            max={20}
                            className="w-20 px-2 py-1 bg-neutral-800 border border-white/10 rounded-lg text-white text-right text-sm"
                        />
                    </div>

                    {/* Residual value option */}
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={includeResidual}
                            onChange={(e) => setIncludeResidual(e.target.checked)}
                            className="w-4 h-4 rounded border-neutral-600 text-blue-500 focus:ring-blue-500"
                        />
                        <div>
                            <p className="text-sm text-neutral-300">
                                {language === 'ar' ? 'قرض مع قيمة متبقية' : 'Lån med restvärde'}
                            </p>
                            <p className="text-xs text-neutral-500">
                                {language === 'ar' ? 'دفعات شهرية أقل، دفعة نهائية أكبر' : 'Lägre månadskostnad, slutbetalning'}
                            </p>
                        </div>
                    </label>

                    {includeResidual && (
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-neutral-400">
                                    {language === 'ar' ? 'القيمة المتبقية' : 'Restvärde'}
                                </span>
                                <span className="text-white font-medium">
                                    {residualPercent}% ({formatPrice(calculation.residualValue, language as 'ar' | 'en')})
                                </span>
                            </div>
                            <input
                                type="range"
                                min={10}
                                max={40}
                                step={5}
                                value={residualPercent}
                                onChange={(e) => setResidualPercent(Number(e.target.value))}
                                className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                        </div>
                    )}

                    {/* Summary */}
                    <div className="bg-neutral-800/50 rounded-xl p-3 space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-neutral-400">{language === 'ar' ? 'مبلغ القرض' : 'Lånebelopp'}</span>
                            <span className="text-white">{formatPrice(calculation.loanAmount, language as 'ar' | 'en')}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-neutral-400">{language === 'ar' ? 'إجمالي الفوائد' : 'Total ränta'}</span>
                            <span className="text-white">{formatPrice(calculation.totalInterest, language as 'ar' | 'en')}</span>
                        </div>
                        <div className="flex justify-between text-sm pt-2 border-t border-white/10">
                            <span className="text-neutral-300 font-medium">{language === 'ar' ? 'الدفعة الشهرية' : 'Månadskostnad'}</span>
                            <span className="text-blue-400 font-bold">{calculation.monthlyPayment.toLocaleString()} {language === 'ar' ? 'ل.س' : 'SYP'}</span>
                        </div>
                    </div>

                    {/* Info note */}
                    <div className="flex items-start gap-2 text-xs text-neutral-500">
                        <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <p>
                            {language === 'ar'
                                ? 'هذا حساب تقريبي. المبلغ الفعلي يعتمد على تقييم الائتمان.'
                                : 'Detta är en preliminär beräkning. Faktisk kostnad beror på kreditprövning.'}
                        </p>
                    </div>

                    {/* CTA */}
                    <button className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition-colors">
                        {language === 'ar' ? 'تقديم طلب تمويل' : 'Ansök om billån'}
                    </button>
                </div>
            )}
        </div>
    );
}
