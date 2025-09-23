'use client';

import React from 'react';
import { useStore } from '@/store';

interface StepIndicatorProps {
    className?: string;
}

const steps = [
    { id: 'rule-selection', label: 'ルール選択', description: 'チェックルールの設定' },
    { id: 'file-upload', label: 'ファイル選択', description: 'チェック対象ファイルのアップロード' },
    { id: 'check-results', label: 'チェック結果', description: '問題点の確認' },
    { id: 'corrections', label: '修正確認', description: '修正内容の選択' },
    { id: 'download', label: 'ダウンロード', description: '修正済みファイルの取得' }
] as const;

export const StepIndicator: React.FC<StepIndicatorProps> = ({ className = '' }) => {
    const { currentStep } = useStore();

    const getCurrentStepIndex = () => {
        return steps.findIndex(step => step.id === currentStep);
    };

    const currentStepIndex = getCurrentStepIndex();

    const getStepStatus = (index: number) => {
        if (index < currentStepIndex) return 'completed';
        if (index === currentStepIndex) return 'current';
        return 'pending';
    };

    const getStepClasses = (status: string) => {
        const baseClasses = 'flex items-center justify-center w-10 h-10 rounded-full border-2 text-sm font-semibold transition-all duration-200';
        
        switch (status) {
            case 'completed':
                return `${baseClasses} bg-blue-600 border-blue-600 text-white`;
            case 'current':
                return `${baseClasses} bg-blue-100 border-blue-600 text-blue-600`;
            case 'pending':
                return `${baseClasses} bg-gray-100 border-gray-300 text-gray-500`;
            default:
                return baseClasses;
        }
    };

    const getConnectorClasses = (index: number) => {
        const baseClasses = 'flex-1 h-0.5 transition-all duration-200';
        const isCompleted = index < currentStepIndex;
        
        return `${baseClasses} ${isCompleted ? 'bg-blue-600' : 'bg-gray-300'}`;
    };

    return (
        <div className={`w-full max-w-4xl mx-auto ${className}`}>
            {/* ステップ表示部分 */}
            <div className="flex items-center justify-between mb-8">
                {steps.map((step, index) => {
                    const status = getStepStatus(index);
                    const isLast = index === steps.length - 1;

                    return (
                        <React.Fragment key={step.id}>
                            {/* ステップ円 */}
                            <div className="flex flex-col items-center">
                                <div className={getStepClasses(status)}>
                                    {status === 'completed' ? (
                                        <svg 
                                            className="w-6 h-6" 
                                            fill="currentColor" 
                                            viewBox="0 0 20 20"
                                        >
                                            <path 
                                                fillRule="evenodd" 
                                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                                                clipRule="evenodd" 
                                            />
                                        </svg>
                                    ) : (
                                        <span>{index + 1}</span>
                                    )}
                                </div>
                                
                                {/* ステップラベル */}
                                <div className="mt-2 text-center">
                                    <div className={`text-sm font-medium ${
                                        status === 'current' ? 'text-blue-600' : 
                                        status === 'completed' ? 'text-gray-900' : 'text-gray-500'
                                    }`}>
                                        {step.label}
                                    </div>
                                    <div className="text-xs text-gray-400 mt-1 hidden sm:block">
                                        {step.description}
                                    </div>
                                </div>
                            </div>

                            {/* 接続線 */}
                            {!isLast && (
                                <div className={getConnectorClasses(index)} />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>

            {/* 現在のステップ情報 */}
            <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    {steps[currentStepIndex]?.label}
                </h2>
                <p className="text-gray-600">
                    {steps[currentStepIndex]?.description}
                </p>
            </div>
        </div>
    );
};

export default StepIndicator;