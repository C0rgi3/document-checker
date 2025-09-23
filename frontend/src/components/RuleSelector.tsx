'use client';

import React, { useState } from 'react';
import { useStore } from '@/store';
import { Rule } from '@/types';

interface RuleSelectorProps {
    className?: string;
}

// 利用可能なルールセット（ローカル定義）
const availableRuleSets = [
    { id: 'basic', name: '基本チェック', description: '文字化けや基本的な書式をチェック' },
    { id: 'business', name: 'ビジネス文書', description: 'ビジネス文書に適した内容をチェック' },
    { id: 'academic', name: '学術文書', description: '学術文書の形式をチェック' }
];

// デフォルトルールセット（ローカル定義）
const getDefaultRules = (ruleSetId: string): Rule[] => {
    const ruleSets: Record<string, Rule[]> = {
        basic: [
            {
                id: 'basic-1',
                name: '文字化け検出',
                description: '文字化けや不正な文字を検出します',
                category: 'format',
                severity: 'high',
                enabled: true,
                pattern: '[\uFFFD\u0000-\u001F\u007F-\u009F]',
                message: '文字化けまたは不正な文字が検出されました'
            },
            {
                id: 'basic-2',
                name: '全角スペース検出',
                description: '全角スペースを検出します',
                category: 'format',
                severity: 'medium',
                enabled: true,
                pattern: '　',
                message: '全角スペースが使用されています'
            }
        ],
        business: [
            {
                id: 'business-1',
                name: '敬語チェック',
                description: 'ビジネス文書に適切な敬語が使用されているかチェックします',
                category: 'content',
                severity: 'medium',
                enabled: true,
                pattern: '(である|だ)(?![。、])',
                message: 'ビジネス文書では丁寧語の使用を推奨します'
            },
            {
                id: 'business-2',
                name: '日付形式統一',
                description: '日付形式が統一されているかチェックします',
                category: 'format',
                severity: 'low',
                enabled: true,
                pattern: '\\d{4}/\\d{1,2}/\\d{1,2}',
                message: '日付形式を統一してください（YYYY年MM月DD日推奨）'
            }
        ],
        academic: [
            {
                id: 'academic-1',
                name: '参考文献形式',
                description: '参考文献の記載形式をチェックします',
                category: 'content',
                severity: 'high',
                enabled: true,
                pattern: '参考文献|引用|出典',
                message: '参考文献の形式を確認してください'
            },
            {
                id: 'academic-2',
                name: '図表番号',
                description: '図表に適切な番号が付けられているかチェックします',
                category: 'structure',
                severity: 'medium',
                enabled: true,
                pattern: '(図|表)\\s*\\d+',
                message: '図表番号の形式を統一してください'
            }
        ]
    };
    
    return ruleSets[ruleSetId] || [];
};

export const RuleSelector: React.FC<RuleSelectorProps> = ({ className = '' }) => {
    const {
        selectedRuleSet,
        setSelectedRuleSet,
        customRules,
        addCustomRule,
        removeCustomRule,
        setCurrentStep
    } = useStore();

    const [showCustomRuleForm, setShowCustomRuleForm] = useState(false);
    const [newRule, setNewRule] = useState<Partial<Rule>>({
        name: '',
        description: '',
        category: 'format',
        severity: 'medium',
        enabled: true,
        pattern: '',
        message: ''
    });

    // ルールセット選択
    const handleRuleSetSelect = (ruleSetId: string) => {
        setSelectedRuleSet(ruleSetId);
    };

    // カスタムルール追加
    const handleAddCustomRule = () => {
        if (newRule.name && newRule.pattern && newRule.message) {
            const rule: Rule = {
                id: `custom-${Date.now()}`,
                name: newRule.name,
                description: newRule.description || '',
                category: newRule.category as Rule['category'],
                severity: newRule.severity as Rule['severity'],
                enabled: newRule.enabled ?? true,
                pattern: newRule.pattern,
                message: newRule.message
            };
            
            addCustomRule(rule);
            setNewRule({
                name: '',
                description: '',
                category: 'format',
                severity: 'medium',
                enabled: true,
                pattern: '',
                message: ''
            });
            setShowCustomRuleForm(false);
        }
    };

    // 次のステップへ
    const handleNext = () => {
        if (selectedRuleSet || customRules.length > 0) {
            setCurrentStep('file-upload');
        }
    };

    // 選択されたルールセットのルールを取得
    const selectedRules = selectedRuleSet ? getDefaultRules(selectedRuleSet) : [];

    return (
        <div className={`max-w-4xl mx-auto ${className}`}>
            {/* ルールセット選択 */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">プリセットルールセット</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {availableRuleSets.map((ruleSet) => (
                        <div
                            key={ruleSet.id}
                            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                                selectedRuleSet === ruleSet.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => handleRuleSetSelect(ruleSet.id)}
                        >
                            <h3 className="font-medium text-gray-900 mb-2">{ruleSet.name}</h3>
                            <p className="text-sm text-gray-600">{ruleSet.description}</p>
                            <div className="mt-3 text-xs text-gray-500">
                                {getDefaultRules(ruleSet.id).length} ルール
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 選択されたルールセットの詳細 */}
            {selectedRuleSet && selectedRules.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h3 className="text-lg font-semibold mb-4">
                        選択中のルール: {availableRuleSets.find(rs => rs.id === selectedRuleSet)?.name}
                    </h3>
                    <div className="space-y-3">
                        {selectedRules.map((rule) => (
                            <div key={rule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-2">
                                        <span className="font-medium">{rule.name}</span>
                                        <span className={`px-2 py-1 text-xs rounded ${
                                            rule.severity === 'high' ? 'bg-red-100 text-red-800' :
                                            rule.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>
                                            {rule.severity}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">{rule.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* カスタムルール */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">カスタムルール</h3>
                    <button
                        onClick={() => setShowCustomRuleForm(!showCustomRuleForm)}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                        ルール追加
                    </button>
                </div>

                {/* カスタムルール追加フォーム */}
                {showCustomRuleForm && (
                    <div className="border border-gray-200 rounded-lg p-4 mb-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    ルール名 *
                                </label>
                                <input
                                    type="text"
                                    value={newRule.name || ''}
                                    onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="例: 文末統一チェック"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    カテゴリ
                                </label>
                                <select
                                    value={newRule.category || 'format'}
                                    onChange={(e) => setNewRule({ ...newRule, category: e.target.value as Rule['category'] })}
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="format">書式</option>
                                    <option value="content">内容</option>
                                    <option value="structure">構造</option>
                                    <option value="style">スタイル</option>
                                </select>
                            </div>
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                説明
                            </label>
                            <input
                                type="text"
                                value={newRule.description || ''}
                                onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="このルールの説明を入力してください"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                検索パターン（正規表現） *
                            </label>
                            <input
                                type="text"
                                value={newRule.pattern || ''}
                                onChange={(e) => setNewRule({ ...newRule, pattern: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="例: です。|ます。"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                エラーメッセージ *
                            </label>
                            <input
                                type="text"
                                value={newRule.message || ''}
                                onChange={(e) => setNewRule({ ...newRule, message: e.target.value })}
                                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="例: 文末の統一を確認してください"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <label className="block text-sm font-medium text-gray-700">
                                    重要度:
                                </label>
                                <select
                                    value={newRule.severity || 'medium'}
                                    onChange={(e) => setNewRule({ ...newRule, severity: e.target.value as Rule['severity'] })}
                                    className="border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="low">低</option>
                                    <option value="medium">中</option>
                                    <option value="high">高</option>
                                </select>
                            </div>
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => setShowCustomRuleForm(false)}
                                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                                >
                                    キャンセル
                                </button>
                                <button
                                    onClick={handleAddCustomRule}
                                    disabled={!newRule.name || !newRule.pattern || !newRule.message}
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                >
                                    追加
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* カスタムルール一覧 */}
                {customRules.length > 0 && (
                    <div className="space-y-3">
                        {customRules.map((rule) => (
                            <div key={rule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-2">
                                        <span className="font-medium">{rule.name}</span>
                                        <span className={`px-2 py-1 text-xs rounded ${
                                            rule.severity === 'high' ? 'bg-red-100 text-red-800' :
                                            rule.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>
                                            {rule.severity}
                                        </span>
                                        <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">
                                            カスタム
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">{rule.description}</p>
                                </div>
                                <button
                                    onClick={() => removeCustomRule(rule.id)}
                                    className="text-red-600 hover:text-red-800 p-1"
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {customRules.length === 0 && !showCustomRuleForm && (
                    <p className="text-gray-500 text-center py-8">
                        カスタムルールが設定されていません
                    </p>
                )}
            </div>

            {/* 次へボタン */}
            <div className="flex justify-end">
                <button
                    onClick={handleNext}
                    disabled={!selectedRuleSet && customRules.length === 0}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                    ファイル選択へ進む
                </button>
            </div>
        </div>
    );
};

export default RuleSelector;