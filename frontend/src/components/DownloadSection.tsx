'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '@/store';
import { CheckResult, FileInfo } from '@/types';

interface DownloadSectionProps {
    className?: string;
}

interface ProcessedFile {
    id: string;
    originalName: string;
    processedName: string;
    size: number;
    correctionCount: number;
    downloadUrl?: string;
    status: 'processing' | 'completed' | 'error';
    errorMessage?: string;
}

interface ProcessingSummary {
    totalFiles: number;
    totalCorrections: number;
    completedFiles: number;
    errorFiles: number;
    processingTime: number;
}

export const DownloadSection: React.FC<DownloadSectionProps> = ({ className = '' }) => {
    const {
        files,
        checkResults,
        setCurrentStep,
        isLoading,
        setIsLoading,
        addError,
        clearErrors
    } = useStore();

    const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
    const [summary, setSummary] = useState<ProcessingSummary | null>(null);
    const [downloadAll, setDownloadAll] = useState(false);
    const [showReport, setShowReport] = useState(false);
    const [reportData, setReportData] = useState<string>('');

    // 処理開始
    useEffect(() => {
        processFiles();
    }, []);

    const processFiles = async () => {
        setIsLoading(true);
        clearErrors();

        try {
            const startTime = Date.now();
            const processed: ProcessedFile[] = [];

            // 各ファイルを処理（モック処理）
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const fileResults = checkResults.filter(result => result.fileId === file.id);
                
                // 処理中状態を表示
                const processingFile: ProcessedFile = {
                    id: file.id,
                    originalName: file.name,
                    processedName: generateProcessedName(file.name),
                    size: file.size,
                    correctionCount: fileResults.length,
                    status: 'processing'
                };
                
                setProcessedFiles(prev => [...prev.filter(f => f.id !== file.id), processingFile]);
                
                // 2秒の遅延でモック処理
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                // 90%の確率で成功
                const isSuccess = Math.random() > 0.1;
                
                const completedFile: ProcessedFile = {
                    ...processingFile,
                    status: isSuccess ? 'completed' : 'error',
                    downloadUrl: isSuccess ? `#download-${file.id}` : undefined,
                    errorMessage: isSuccess ? undefined : '処理中にエラーが発生しました'
                };
                
                processed.push(completedFile);
                setProcessedFiles(prev => [...prev.filter(f => f.id !== file.id), completedFile]);
            }

            const endTime = Date.now();
            const processingTime = Math.round((endTime - startTime) / 1000);

            // サマリー作成
            const summaryData: ProcessingSummary = {
                totalFiles: files.length,
                totalCorrections: checkResults.length,
                completedFiles: processed.filter(f => f.status === 'completed').length,
                errorFiles: processed.filter(f => f.status === 'error').length,
                processingTime
            };

            setSummary(summaryData);
            generateReport(processed, summaryData);

        } catch (error) {
            addError('ファイル処理中にエラーが発生しました');
        } finally {
            setIsLoading(false);
        }
    };

    // 処理済みファイル名生成
    const generateProcessedName = (originalName: string): string => {
        const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
        const extension = originalName.split('.').pop();
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        return `${nameWithoutExt}_corrected_${timestamp}.${extension}`;
    };

    // レポート生成
    const generateReport = (processed: ProcessedFile[], summaryData: ProcessingSummary) => {
        const report = `
文書チェックツール 処理レポート
=====================================

処理日時: ${new Date().toLocaleString('ja-JP')}
処理時間: ${summaryData.processingTime}秒

■ 処理サマリー
- 処理対象ファイル数: ${summaryData.totalFiles}件
- 修正適用数: ${summaryData.totalCorrections}件
- 正常完了: ${summaryData.completedFiles}件
- エラー: ${summaryData.errorFiles}件

■ ファイル別結果
${processed.map(file => `
- ${file.originalName}
  状態: ${file.status === 'completed' ? '完了' : file.status === 'error' ? 'エラー' : '処理中'}
  修正数: ${file.correctionCount}件
  ${file.errorMessage ? `エラー: ${file.errorMessage}` : ''}
`).join('')}

■ 適用された修正内容
${checkResults.map(result => `
- ${result.message} (${result.line}行:${result.column}列)
  重要度: ${result.severity === 'high' ? '高' : result.severity === 'medium' ? '中' : '低'}
  ${result.suggestion ? `修正提案: ${result.suggestion}` : ''}
`).join('')}

=====================================
文書チェックツール v1.0
        `.trim();

        setReportData(report);
    };

    // ファイルダウンロード（モック）
    const downloadFile = (file: ProcessedFile) => {
        // 実際の実装では、サーバーからファイルをダウンロード
        const blob = new Blob([`修正済みファイル: ${file.processedName}`], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.processedName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // 全ファイルダウンロード
    const downloadAllFiles = () => {
        const completedFiles = processedFiles.filter(f => f.status === 'completed');
        completedFiles.forEach(file => {
            setTimeout(() => downloadFile(file), 100);
        });
    };

    // レポートダウンロード
    const downloadReport = () => {
        const blob = new Blob([reportData], { type: 'text/plain; charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `document-check-report-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // 新しいチェック開始
    const startNewCheck = () => {
        setCurrentStep('rule-selection');
        // 状態をリセット
        setProcessedFiles([]);
        setSummary(null);
        setReportData('');
        clearErrors();
    };

    // ファイルサイズフォーマット
    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // ステータスアイコン
    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return '✅';
            case 'error':
                return '❌';
            case 'processing':
                return '⏳';
            default:
                return '📄';
        }
    };

    // ステータススタイル
    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'completed':
                return 'text-green-600 bg-green-100';
            case 'error':
                return 'text-red-600 bg-red-100';
            case 'processing':
                return 'text-yellow-600 bg-yellow-100';
            default:
                return 'text-gray-600 bg-gray-100';
        }
    };

    if (isLoading && !summary) {
        return (
            <div className={`max-w-4xl mx-auto ${className}`}>
                <div className="bg-white rounded-lg shadow p-6 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <h2 className="text-xl font-semibold mb-2">ファイルを処理中...</h2>
                    <p className="text-gray-600">修正を適用してファイルを生成しています。</p>
                    <div className="mt-4 text-sm text-gray-500">
                        {processedFiles.length > 0 && (
                            <p>処理済み: {processedFiles.filter(f => f.status !== 'processing').length}/{files.length} ファイル</p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`max-w-4xl mx-auto ${className}`}>
            {/* 処理完了サマリー */}
            {summary && (
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <div className="flex items-center mb-4">
                        <span className="text-2xl mr-3">🎉</span>
                        <h2 className="text-xl font-semibold">処理完了</h2>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="text-center p-4 bg-blue-50 rounded">
                            <div className="text-2xl font-bold text-blue-600">{summary.totalFiles}</div>
                            <div className="text-sm text-blue-600">処理ファイル数</div>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded">
                            <div className="text-2xl font-bold text-green-600">{summary.completedFiles}</div>
                            <div className="text-sm text-green-600">正常完了</div>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded">
                            <div className="text-2xl font-bold text-purple-600">{summary.totalCorrections}</div>
                            <div className="text-sm text-purple-600">適用修正数</div>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded">
                            <div className="text-2xl font-bold text-gray-600">{summary.processingTime}秒</div>
                            <div className="text-sm text-gray-600">処理時間</div>
                        </div>
                    </div>

                    {summary.errorFiles > 0 && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded mb-4">
                            <h3 className="text-red-800 font-medium mb-2">
                                ⚠️ {summary.errorFiles}件のファイルでエラーが発生しました
                            </h3>
                            <p className="text-red-700 text-sm">
                                エラーの詳細は下記のファイル一覧をご確認ください。
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* ダウンロードオプション */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">ダウンロードオプション</h3>
                <div className="flex flex-wrap gap-4">
                    <button
                        onClick={downloadAllFiles}
                        disabled={processedFiles.filter(f => f.status === 'completed').length === 0}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                    >
                        <span>📦</span>
                        <span>すべてのファイルをダウンロード</span>
                    </button>
                    <button
                        onClick={downloadReport}
                        className="px-6 py-3 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex items-center space-x-2"
                    >
                        <span>📊</span>
                        <span>処理レポートをダウンロード</span>
                    </button>
                    <button
                        onClick={() => setShowReport(!showReport)}
                        className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2"
                    >
                        <span>👁️</span>
                        <span>{showReport ? 'レポートを隠す' : 'レポートを表示'}</span>
                    </button>
                </div>
            </div>

            {/* レポート表示 */}
            {showReport && (
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4">処理レポート</h3>
                    <pre className="bg-gray-50 p-4 rounded text-sm overflow-x-auto whitespace-pre-wrap">
                        {reportData}
                    </pre>
                </div>
            )}

            {/* ファイル一覧 */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4">処理済みファイル</h3>
                <div className="space-y-4">
                    {processedFiles.map(file => (
                        <div key={file.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3 flex-1">
                                    <span className="text-2xl">{getStatusIcon(file.status)}</span>
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-1">
                                            <h4 className="font-medium">{file.originalName}</h4>
                                            <span className={`px-2 py-1 text-xs rounded ${getStatusStyle(file.status)}`}>
                                                {file.status === 'completed' ? '完了' : 
                                                 file.status === 'error' ? 'エラー' : '処理中'}
                                            </span>
                                        </div>
                                        <div className="text-sm text-gray-600">
                                            {file.status === 'completed' && (
                                                <p>修正済み: {file.processedName}</p>
                                            )}
                                            <p>サイズ: {formatFileSize(file.size)} | 修正数: {file.correctionCount}件</p>
                                            {file.errorMessage && (
                                                <p className="text-red-600">エラー: {file.errorMessage}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {file.status === 'completed' && (
                                        <button
                                            onClick={() => downloadFile(file)}
                                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex items-center space-x-1"
                                        >
                                            <span>⬇️</span>
                                            <span>ダウンロード</span>
                                        </button>
                                    )}
                                    {file.status === 'processing' && (
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* アクションボタン */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        処理が完了しました。ファイルをダウンロードするか、新しいチェックを開始してください。
                    </div>
                    <div className="flex space-x-4">
                        <button
                            onClick={() => setCurrentStep('corrections')}
                            className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            ← 修正確認に戻る
                        </button>
                        <button
                            onClick={startNewCheck}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            新しいチェックを開始
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DownloadSection;