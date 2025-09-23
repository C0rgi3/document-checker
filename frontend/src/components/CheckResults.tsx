'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '@/store';
import { CheckResult, Rule } from '@/types';

interface CheckResultsProps {
    className?: string;
}

interface GroupedResult {
    fileId: string;
    fileName: string;
    results: CheckResult[];
    errorCount: number;
    warningCount: number;
    infoCount: number;
}

export const CheckResults: React.FC<CheckResultsProps> = ({ className = '' }) => {
    const {
        files,
        checkResults,
        setCheckResults,
        selectedRuleSet,
        customRules,
        setCurrentStep,
        isLoading,
        setIsLoading,
        addError
    } = useStore();

    const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
    const [selectedFile, setSelectedFile] = useState<string>('all');
    const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());

    // チェック実行
    useEffect(() => {
        if (files.length > 0 && checkResults.length === 0) {
            executeCheck();
        }
    }, [files]);

    // モックチェック実行（実際の実装では外部APIを呼び出し）
    const executeCheck = async () => {
        setIsLoading(true);
        
        try {
            // 2秒の遅延でモックチェック結果を生成
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const mockResults: CheckResult[] = [];
            
            files.forEach(file => {
                // ファイルタイプに応じたモック結果を生成
                const fileResults = generateMockResults(file.id, file.name, file.type);
                mockResults.push(...fileResults);
            });

            setCheckResults(mockResults);
        } catch (error) {
            addError('チェック実行中にエラーが発生しました');
        } finally {
            setIsLoading(false);
        }
    };

    // モック結果生成
    const generateMockResults = (fileId: string, fileName: string, fileType: string): CheckResult[] => {
        const results: CheckResult[] = [];
        const baseRules = [
            { id: 'rule-1', message: '全角スペースが使用されています', severity: 'medium' as const },
            { id: 'rule-2', message: '文字化けまたは不正な文字が検出されました', severity: 'high' as const },
            { id: 'rule-3', message: '日付形式を統一してください', severity: 'low' as const },
            { id: 'rule-4', message: 'ビジネス文書では丁寧語の使用を推奨します', severity: 'medium' as const },
            { id: 'rule-5', message: '図表番号の形式を統一してください', severity: 'low' as const }
        ];

        // ランダムに3-7個の結果を生成
        const resultCount = Math.floor(Math.random() * 5) + 3;
        
        for (let i = 0; i < resultCount; i++) {
            const rule = baseRules[Math.floor(Math.random() * baseRules.length)];
            const line = Math.floor(Math.random() * 100) + 1;
            const column = Math.floor(Math.random() * 50) + 1;
            
            results.push({
                id: `result-${fileId}-${i}`,
                fileId,
                ruleId: rule.id,
                line,
                column,
                message: rule.message,
                severity: rule.severity,
                suggestion: generateSuggestion(rule.message),
                context: generateContext(rule.message, line)
            });
        }

        return results;
    };

    // 修正提案生成
    const generateSuggestion = (message: string): string => {
        if (message.includes('全角スペース')) {
            return '全角スペースを半角スペースに変更してください';
        } else if (message.includes('文字化け')) {
            return '正しい文字に修正するか、文字エンコーディングを確認してください';
        } else if (message.includes('日付形式')) {
            return 'YYYY年MM月DD日の形式に統一してください';
        } else if (message.includes('丁寧語')) {
            return '「である」を「です」に、「だ」を「です」に変更してください';
        } else if (message.includes('図表番号')) {
            return '「図1」「表1」のように番号を付けてください';
        }
        return '適切な形式に修正してください';
    };

    // コンテキスト生成
    const generateContext = (message: string, line: number): string => {
        const contexts = [
            `${line}行目: この部分に問題があります。`,
            `${line}行目: 「サンプルテキスト」の箇所を確認してください。`,
            `${line}行目: 該当箇所の修正が必要です。`,
            `${line}行目: 書式を統一してください。`
        ];
        return contexts[Math.floor(Math.random() * contexts.length)];
    };

    // 結果をファイル別にグループ化
    const groupedResults: GroupedResult[] = files.map(file => {
        const fileResults = checkResults.filter(result => result.fileId === file.id);
        return {
            fileId: file.id,
            fileName: file.name,
            results: fileResults,
            errorCount: fileResults.filter(r => r.severity === 'high').length,
            warningCount: fileResults.filter(r => r.severity === 'medium').length,
            infoCount: fileResults.filter(r => r.severity === 'low').length
        };
    });

    // フィルタリング
    const filteredResults = groupedResults.map(group => ({
        ...group,
        results: group.results.filter(result => {
            const severityMatch = selectedSeverity === 'all' || result.severity === selectedSeverity;
            const fileMatch = selectedFile === 'all' || result.fileId === selectedFile;
            return severityMatch && fileMatch;
        })
    })).filter(group => group.results.length > 0);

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

    // 重要度別スタイル
    const getSeverityStyle = (severity: string) => {
        switch (severity) {
            case 'high':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'low':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    // 重要度別アイコン
    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case 'high':
                return '🚨';
            case 'medium':
                return '⚠️';
            case 'low':
                return 'ℹ️';
            default:
                return '📝';
        }
    };

    // 統計情報
    const totalResults = checkResults.length;
    const totalErrors = checkResults.filter(r => r.severity === 'high').length;
    const totalWarnings = checkResults.filter(r => r.severity === 'medium').length;
    const totalInfo = checkResults.filter(r => r.severity === 'low').length;

    if (isLoading) {
        return (
            <div className={`max-w-4xl mx-auto ${className}`}>
                <div className="bg-white rounded-lg shadow p-6 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <h2 className="text-xl font-semibold mb-2">チェック実行中...</h2>
                    <p className="text-gray-600">ファイルを解析しています。しばらくお待ちください。</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`max-w-4xl mx-auto ${className}`}>
            {/* 結果サマリー */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">チェック結果サマリー</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded">
                        <div className="text-2xl font-bold text-gray-900">{totalResults}</div>
                        <div className="text-sm text-gray-600">総問題数</div>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded">
                        <div className="text-2xl font-bold text-red-600">{totalErrors}</div>
                        <div className="text-sm text-red-600">エラー</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded">
                        <div className="text-2xl font-bold text-yellow-600">{totalWarnings}</div>
                        <div className="text-sm text-yellow-600">警告</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded">
                        <div className="text-2xl font-bold text-blue-600">{totalInfo}</div>
                        <div className="text-sm text-blue-600">情報</div>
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

            {/* チェック結果一覧 */}
            <div className="space-y-4 mb-6">
                {filteredResults.map(group => (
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
                                            {group.results.length} 件の問題
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {group.errorCount > 0 && (
                                        <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded">
                                            エラー {group.errorCount}
                                        </span>
                                    )}
                                    {group.warningCount > 0 && (
                                        <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded">
                                            警告 {group.warningCount}
                                        </span>
                                    )}
                                    {group.infoCount > 0 && (
                                        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                                            情報 {group.infoCount}
                                        </span>
                                    )}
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

                        {/* 結果詳細 */}
                        {expandedFiles.has(group.fileId) && (
                            <div className="p-4">
                                <div className="space-y-3">
                                    {group.results.map(result => (
                                        <div key={result.id} className={`border rounded-lg p-4 ${getSeverityStyle(result.severity)}`}>
                                            <div className="flex items-start space-x-3">
                                                <span className="text-lg">{getSeverityIcon(result.severity)}</span>
                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <span className="font-medium">{result.message}</span>
                                                        <span className="text-xs px-2 py-1 bg-white rounded">
                                                            {result.line}行:{result.column}列
                                                        </span>
                                                    </div>
                                                    {result.context && (
                                                        <p className="text-sm mb-2">{result.context}</p>
                                                    )}
                                                    {result.suggestion && (
                                                        <div className="text-sm">
                                                            <strong>修正提案:</strong> {result.suggestion}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* アクションボタン */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                    <div className="flex space-x-4">
                        <button
                            onClick={executeCheck}
                            className="px-4 py-2 text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition-colors"
                        >
                            再チェック
                        </button>
                        <button className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors">
                            レポート出力
                        </button>
                    </div>
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setCurrentStep('file-upload')}
                            className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            ← ファイル選択に戻る
                        </button>
                        <button
                            onClick={() => setCurrentStep('corrections')}
                            disabled={checkResults.length === 0}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                        >
                            修正確認へ進む →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckResults;