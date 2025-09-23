'use client';

import React, { useState, useCallback, useRef } from 'react';
import { useStore } from '@/store';
import { FileInfo } from '@/types';

interface FileUploadProps {
    className?: string;
}

const ACCEPTED_FILE_TYPES = {
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
    'application/vnd.ms-excel': '.xls',
    'application/msword': '.doc',
    'application/vnd.ms-powerpoint': '.ppt'
};

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_FILES = 10;

export const FileUpload: React.FC<FileUploadProps> = ({ className = '' }) => {
    const {
        files,
        addFile,
        removeFile,
        setCurrentStep,
        addError,
        clearErrors
    } = useStore();

    const [isDragOver, setIsDragOver] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // ファイル検証
    const validateFile = (file: File): string | null => {
        // ファイルタイプチェック
        if (!Object.keys(ACCEPTED_FILE_TYPES).includes(file.type)) {
            return `サポートされていないファイル形式です: ${file.name}`;
        }

        // ファイルサイズチェック
        if (file.size > MAX_FILE_SIZE) {
            return `ファイルサイズが大きすぎます: ${file.name} (最大50MB)`;
        }

        // 重複チェック
        if (files.some(f => f.name === file.name && f.size === file.size)) {
            return `同じファイルが既に追加されています: ${file.name}`;
        }

        return null;
    };

    // ファイル処理
    const processFiles = useCallback(async (fileList: FileList) => {
        clearErrors();
        setIsUploading(true);

        const newFiles: File[] = Array.from(fileList);
        
        // ファイル数チェック
        if (files.length + newFiles.length > MAX_FILES) {
            addError(`最大${MAX_FILES}ファイルまでアップロード可能です`);
            setIsUploading(false);
            return;
        }

        for (const file of newFiles) {
            const error = validateFile(file);
            if (error) {
                addError(error);
                continue;
            }

            try {
                // ファイル情報を作成
                const fileInfo: FileInfo = {
                    id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    lastModified: file.lastModified,
                    path: file.name // 実際のアップロードでは適切なパスを設定
                };

                addFile(fileInfo);
            } catch (error) {
                addError(`ファイルの処理中にエラーが発生しました: ${file.name}`);
            }
        }

        setIsUploading(false);
    }, [files, addFile, addError, clearErrors]);

    // ドラッグ&ドロップハンドラー
    const handleDragEnter = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processFiles(files);
        }
    }, [processFiles]);

    // ファイル選択ハンドラー
    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            processFiles(files);
        }
        // input要素をリセット
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [processFiles]);

    // ファイル選択ボタンクリック
    const handleSelectClick = () => {
        fileInputRef.current?.click();
    };

    // ファイルサイズをフォーマット
    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // ファイルタイプアイコン
    const getFileIcon = (type: string) => {
        if (type.includes('spreadsheet') || type.includes('excel')) {
            return '📊'; // Excel
        } else if (type.includes('wordprocessing') || type.includes('msword')) {
            return '📄'; // Word
        } else if (type.includes('presentation') || type.includes('powerpoint')) {
            return '📊'; // PowerPoint
        }
        return '📁';
    };

    // 次のステップへ
    const handleNext = () => {
        if (files.length > 0) {
            setCurrentStep('check-results');
        }
    };

    return (
        <div className={`max-w-4xl mx-auto ${className}`}>
            {/* ファイルアップロードエリア */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">ファイルアップロード</h2>
                
                {/* ドラッグ&ドロップエリア */}
                <div
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
                        isDragOver
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-300 hover:border-gray-400'
                    }`}
                >
                    <div className="space-y-4">
                        <div className="text-6xl">📁</div>
                        <div>
                            <p className="text-lg font-medium text-gray-900 mb-2">
                                ファイルをドラッグ&ドロップ
                            </p>
                            <p className="text-sm text-gray-600 mb-4">
                                または
                            </p>
                            <button
                                onClick={handleSelectClick}
                                disabled={isUploading}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                            >
                                {isUploading ? 'アップロード中...' : 'ファイルを選択'}
                            </button>
                        </div>
                        <div className="text-xs text-gray-500">
                            <p>対応形式: Excel (.xlsx, .xls), Word (.docx, .doc), PowerPoint (.pptx, .ppt)</p>
                            <p>最大ファイルサイズ: 50MB | 最大ファイル数: {MAX_FILES}</p>
                        </div>
                    </div>
                </div>

                {/* 隠しファイル入力 */}
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".xlsx,.xls,.docx,.doc,.pptx,.ppt"
                    onChange={handleFileSelect}
                    className="hidden"
                />
            </div>

            {/* アップロード済みファイル一覧 */}
            {files.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4">
                        アップロード済みファイル ({files.length}/{MAX_FILES})
                    </h3>
                    <div className="space-y-3">
                        {files.map((file) => (
                            <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded border">
                                <div className="flex items-center space-x-3">
                                    <span className="text-2xl">{getFileIcon(file.type)}</span>
                                    <div>
                                        <div className="font-medium text-gray-900">{file.name}</div>
                                        <div className="text-sm text-gray-500">
                                            {formatFileSize(file.size)} • {new Date(file.lastModified).toLocaleString('ja-JP')}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeFile(file.id)}
                                    className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition-colors"
                                    title="ファイルを削除"
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ファイル処理オプション */}
            {files.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4">処理オプション</h3>
                    <div className="space-y-3">
                        <label className="flex items-center">
                            <input type="checkbox" className="mr-2" defaultChecked />
                            <span className="text-sm">チェック実行前にファイル内容をプレビュー表示</span>
                        </label>
                        <label className="flex items-center">
                            <input type="checkbox" className="mr-2" />
                            <span className="text-sm">軽微な問題は自動修正</span>
                        </label>
                        <label className="flex items-center">
                            <input type="checkbox" className="mr-2" defaultChecked />
                            <span className="text-sm">チェック結果を詳細レポートとして出力</span>
                        </label>
                    </div>
                </div>
            )}

            {/* ナビゲーションボタン */}
            <div className="flex justify-between">
                <button
                    onClick={() => setCurrentStep('rule-selection')}
                    className="px-6 py-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    ← ルール選択に戻る
                </button>
                <button
                    onClick={handleNext}
                    disabled={files.length === 0}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                    チェック実行 →
                </button>
            </div>
        </div>
    );
};

export default FileUpload;