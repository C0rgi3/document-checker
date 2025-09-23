'use client';

import React from 'react';
import { useStore } from '@/store';
import StepIndicator from '@/components/StepIndicator';
import RuleSelector from '@/components/RuleSelector';
import FileUpload from '@/components/FileUpload';
import CheckResults from '@/components/CheckResults';
import CorrectionList from '@/components/CorrectionList';
import DownloadSection from '@/components/DownloadSection';

export default function Home() {
    const { 
        currentStep, 
        setCurrentStep, 
        selectedRuleSet, 
        customRules,
        files,
        errors 
    } = useStore();

    // デバッグ用：ステップ変更ボタン
    const handleStepChange = (step: typeof currentStep) => {
        setCurrentStep(step);
    };

    // 現在のステップに応じたコンテンツを表示
    const renderStepContent = () => {
        switch (currentStep) {
            case 'rule-selection':
                return <RuleSelector />;
            case 'file-upload':
                case 'file-upload':
    return <FileUpload />;
            case 'check-results':
    return <CheckResults />;
            case 'corrections':
    return <CorrectionList />;
            case 'download':
    return <DownloadSection />;
            default:
                return <RuleSelector />;
        }
    };

    return (
        <main className="min-h-screen bg-gray-50">
            {/* ヘッダー */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <h1 className="text-2xl font-bold text-gray-900">
                        文書チェックツール
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Excel・Word・PowerPointファイルの自動チェックと修正提案
                    </p>
                </div>
            </header>

            {/* メインコンテンツ */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* ステップインジケーター */}
                <StepIndicator className="mb-12" />

                {/* エラー表示 */}
                {errors.length > 0 && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                        <h3 className="text-red-800 font-medium mb-2">エラーが発生しました</h3>
                        <ul className="text-red-700 text-sm space-y-1">
                            {errors.map((error, index) => (
                                <li key={index}>• {error}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* ステップコンテンツ */}
                {renderStepContent()}

                {/* デバッグ情報 */}
                <div className="bg-white rounded-lg shadow p-6 mt-8">
                    <h2 className="text-lg font-semibold mb-4">現在の状態（デバッグ用）</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                            <strong>現在のステップ:</strong> {currentStep}
                        </div>
                        <div>
                            <strong>選択中のルールセット:</strong> {selectedRuleSet || '未選択'}
                        </div>
                        <div>
                            <strong>カスタムルール数:</strong> {customRules.length}
                        </div>
                        <div>
                            <strong>アップロード済みファイル数:</strong> {files.length}
                        </div>
                    </div>

                    {/* デバッグ用ステップ変更ボタン */}
                    <div className="flex flex-wrap gap-2">
                        {['rule-selection', 'file-upload', 'check-results', 'corrections', 'download'].map((step) => (
                            <button
                                key={step}
                                onClick={() => handleStepChange(step as typeof currentStep)}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                    currentStep === step
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {step}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* フッター */}
            <footer className="bg-white border-t mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <p className="text-center text-gray-500 text-sm">
                        © 2025 文書チェックツール. All rights reserved.
                    </p>
                </div>
            </footer>
        </main>
    );
}