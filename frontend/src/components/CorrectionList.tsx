'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '@/store';
import { CheckResult, CorrectionSuggestion } from '@/types';

interface CorrectionListProps {
    className?: string;
}

interface GroupedCorrection {
    fileId: string;
    fileName: string;
    corrections: CorrectionSuggestion[];
    appliedCount: number;
    totalCount: number;
}

export const CorrectionList: React.FC<CorrectionListProps> = ({ className = '' }) => {
    const {
        files,
        checkResults,
        setCurrentStep,
        isLoading,
        setIsLoading,
        addError
    } = useStore();

    const [corrections, setCorrections] = useState<CorrectionSuggestion[]>([]);
    const [selectedCorrections, setSelectedCorrections] = useState<Set<string>>(new Set());
    const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());
    const [previewMode, setPreviewMode] = useState(false);
    const [selectedFile, setSelectedFile] = useState<string>('all');
    const [selectedSeverity, setSelectedSeverity] = useState<string>('all');

    // 修正提案生成
    useEffect(() => {
        generateCorrections();
    }, [checkResults]);

    const generateCorrections = () => {
        const newCorrections: CorrectionSuggestion[] = [];

        checkResults.forEach(result => {
            const correction = generateCorrectionSuggestion(result);
            if (correction) {
                newCorrections.push(correction);
            }
        });

        setCorrections(newCorrections);
        // デフォルトで高重要度の修正を選択
        const highPriorityIds = newCorrections
            .filter(c => {
                const result = checkResults.find(r => r.id === c.checkResultId);
                return result?.severity === 'high';
            })
            .map(c => c.id);
        setSelectedCorrections(new Set(highPriorityIds));
    };

    const generateCorrectionSuggestion = (result: CheckResult): CorrectionSuggestion | null => {
        let original = '';
        let corrected = '';
        let confidence = 0;

        // ルールに基づいた修正提案を生成
        if (result.message.includes('全角スペース')) {
            original = '　'; // 全角スペース
            corrected = ' '; // 半角スペース
            confidence = 95;
        } else if (result.message.includes('文字化け')) {
            original = '�'; // 文字化け文字
            corrected = '[文字化け箇所]';
            confidence = 70;
        } else if (result.message.includes('日付形式')) {
            original = '2024/9/21';
            corrected = '2024年9月21日';
            confidence = 90;
        } else if (result.message.includes('丁寧語')) {
            original = 'である';
            corrected = 'です';
            confidence = 85;
        } else if (result.message.includes('図表番号')) {
            original = '図';
            corrected = '図1';
            confidence = 80;
        } else {
            // 一般的な修正提案
            original = 'サンプルテキスト';
            corrected = '修正されたテキスト';
            confidence = 60;
        }

        return {
            id: `correction-${result.id}`,
            checkResultId: result.id,
            original,
            corrected,
            confidence,
            applied: false
        };
    };

    // 修正提案をファイル別にグループ化
    const groupedCorrections: GroupedCorrection[] = files.map(file => {
        const fileResults = checkResults.filter(result => result.fileId === file.id);
        const fileCorrections = corrections.filter(correction => 
            fileResults.some(result => result.id === correction.checkResultId)
        );
        
        return {
            fileId: file.id,
            fileName: file.name,
            corrections: fileCorrections,
            appliedCount: fileCorrections.filter(c => selectedCorrections.has(c.id)).length,
            totalCount: fileCorrections.length
        };
    }).filter(group => group.totalCount > 0);

    // フィルタリング
    const filteredGroups = groupedCorrections.map(group => ({
        ...group,
        corrections: group.corrections.filter(correction => {
            const result = checkResults.find(r => r.id === correction.checkResultId);
            const severityMatch = selectedSeverity === 'all' || result?.severity === selectedSeverity;
            const fileMatch = selectedFile === 'all' || group.fileId === selectedFile;
            return severityMatch && fileMatch;
        })
    })).filter(group => group.corrections.length > 0);

    // 修正選択の切り替え
    const toggleCorrection = (correctionId: string) => {
        const newSelected = new Set(selectedCorrections);
        if (newSelected.has(correctionId)) {
            newSelected.delete(correctionId);
        } else {
            newSelected.add(correctionId);
        }
        setSelectedCorrections(newSelected);
    };

    // 全選択/全解除
    const toggleAllCorrections = (fileId?: string) => {
        const targetCorrections = fileId 
            ? corrections.filter(c => {
                const result = checkResults.find(r => r.id === c.checkResultId);
                return result?.fileId === fileId;
            })
            : corrections;

        const targetIds = targetCorrections.map(c => c.id);
        const allSelected = targetIds.every(id => selectedCorrections.has(id));
        
        const newSelected = new Set(selectedCorrections);
        
        if (allSelected) {
            targetIds.forEach(id => newSelected.delete(id));
        } else {
            targetIds.forEach(id => newSelected.add(id));
        }
        
        setSelectedCorrections(newSelected);
    };

    // ファイル展開/折りたたみ
    const toggleFileExpansion = (fileId: string) => {
        const newExpanded = new Set(expandedFiles);
        if (newExpanded.has(fileId)) {
            newExpanded.delete(fileId);
        } else {
            newExpanded.add(fileId);
        }
        setExpandedFiles(newExpanded);
    };

    // 修正適用
    const applyCorrections = async () => {
        setIsLoading(true);
        
        try {
            // 2秒の遅延でモック処理
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // 選択された修正を適用済みにマーク
            const updatedCorrections = corrections.map(correction => ({
                ...correction,
                applied: selectedCorrections.has(correction.id)
            }));
            
            setCorrections(updatedCorrections);
            setCurrentStep('download');
        } catch (error) {
            addError('修正適用中にエラーが発生しました');
        } finally {
            setIsLoading(false);
        }
    };

    // 重要度別スタイル
    const getSeverityStyle = (severity: string) => {
        switch (severity) {
            case 'high':
                return 'border-l-4 border-red-500 bg-red-50';
            case 'medium':
                return 'border-l-4 border-yellow-500 bg-yellow-50';
            case 'low':
                return 'border-l-4 border-blue-500 bg-blue-50';
            default:
                return 'border-l-4 border-gray-500 bg-gray-50';
        }
    };

    // 信頼度スタイル
    const getConfidenceStyle = (confidence: number) => {
        if (confidence >= 90) return 'text-green-600 bg-green-100';
        if (confidence >= 70) return 'text-yellow-600 bg-yellow-100';
        return 'text-red-600 bg-red-100';
    };

    const totalCorrections = corrections.length;
    const selectedCount = selectedCorrections.size;

    if (isLoading) {
        return (
            <div className={`max-w-4xl mx-auto ${className}`}>
                <div className="bg-white rounded-lg shadow p-6 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <h2 className="text-xl font-semibold mb-2">修正を適用中...</h2>
                    <p className="text-gray-600">ファイルを修正しています。しばらくお待ちください。</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`max-w-4xl mx-auto ${className}`}>
            {/* 修正サマリー */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">修正提案</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-4 bg-blue-50 rounded">
                        <div className="text-2xl font-bold text-blue-600">{totalCorrections}</div>
                        <div className="text-sm text-blue-600">修正提案数</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded">
                        <div className="text-2xl font-bold text-green-600">{selectedCount}</div>
                        <div className="text-sm text-green-600">適用予定</div>
                    </div>
                    <div className="text-center p-4 bg-gray-50 rounded">
                        <div className="text-2xl font-bold text-gray-600">{totalCorrections - selectedCount}</div>
                        <div className="text-sm text-gray-600">スキップ</div>
                    </div>
                </div>
                
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => toggleAllCorrections()}
                            className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                        >
                            {selectedCount === totalCorrections ? '全て解除' : '全て選択'}
                        </button>
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={previewMode}
                                onChange={(e) => setPreviewMode(e.target.checked)}
                                className="mr-2"
                            />
                            <span className="text-sm">プレビューモード</span>
                        </label>
                    </div>
                </div>
            </div>

            {/* フィルター */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">フィルター</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            重要度
                        </label>
                        <select
                            value={selectedSeverity}
                            onChange={(e) => setSelectedSeverity(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="all">すべて</option>
                            <option value="high">エラー</option>
                            <option value="medium">警告</option>
                            <option value="low">情報</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            ファイル
                        </label>
                        <select
                            value={selectedFile}
                            onChange={(e) => setSelectedFile(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="all">すべてのファイル</option>
                            {files.map(file => (
                                <option key={file.id} value={file.id}>{file.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* 修正提案一覧 */}
            <div className="space-y-4 mb-6">
                {filteredGroups.map(group => (
                    <div key={group.fileId} className="bg-white rounded-lg shadow">
                        {/* ファイルヘッダー */}
                        <div 
                            className="p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors"
                            onClick={() => toggleFileExpansion(group.fileId)}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <span className="text-lg">
                                        {expandedFiles.has(group.fileId) ? '📂' : '📁'}
                                    </span>
                                    <div>
                                        <h3 className="font-medium text-gray-900">{group.fileName}</h3>
                                        <p className="text-sm text-gray-600">
                                            {group.appliedCount}/{group.totalCount} 修正を適用予定
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleAllCorrections(group.fileId);
                                        }}
                                        className="px-3 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                                    >
                                        {group.appliedCount === group.totalCount ? '全解除' : '全選択'}
                                    </button>
                                    <svg 
                                        className={`w-5 h-5 transition-transform ${
                                            expandedFiles.has(group.fileId) ? 'rotate-180' : ''
                                        }`} 
                                        fill="currentColor" 
                                        viewBox="0 0 20 20"
                                    >
                                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* 修正詳細 */}
                        {expandedFiles.has(group.fileId) && (
                            <div className="p-4">
                                <div className="space-y-4">
                                    {group.corrections.map(correction => {
                                        const result = checkResults.find(r => r.id === correction.checkResultId);
                                        if (!result) return null;

                                        return (
                                            <div key={correction.id} className={`rounded-lg p-4 ${getSeverityStyle(result.severity)}`}>
                                                <div className="flex items-start space-x-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedCorrections.has(correction.id)}
                                                        onChange={() => toggleCorrection(correction.id)}
                                                        className="mt-1"
                                                    />
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <h4 className="font-medium">{result.message}</h4>
                                                            <span className={`px-2 py-1 text-xs rounded ${getConfidenceStyle(correction.confidence)}`}>
                                                                信頼度 {correction.confidence}%
                                                            </span>
                                                        </div>
                                                        
                                                        <div className="text-sm text-gray-600 mb-3">
                                                            {result.line}行:{result.column}列
                                                        </div>

                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <div>
                                                                <div className="text-sm font-medium text-gray-700 mb-1">修正前:</div>
                                                                <div className="p-2 bg-red-100 rounded text-sm font-mono">
                                                                    {correction.original}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-medium text-gray-700 mb-1">修正後:</div>
                                                                <div className="p-2 bg-green-100 rounded text-sm font-mono">
                                                                    {correction.corrected}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {previewMode && (
                                                            <div className="mt-3 p-3 bg-white rounded border">
                                                                <div className="text-sm font-medium text-gray-700 mb-1">プレビュー:</div>
                                                                <div className="text-sm">
                                                                    修正前の文章が<span className="bg-red-200">{correction.original}</span>から<span className="bg-green-200">{correction.corrected}</span>に変更されます。
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* アクションボタン */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        {selectedCount}件の修正を適用します
                    </div>
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setCurrentStep('check-results')}
                            className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            ← チェック結果に戻る
                        </button>
                        <button
                            onClick={applyCorrections}
                            disabled={selectedCount === 0}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                            修正を適用してダウンロード →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CorrectionList;