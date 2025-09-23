// 基本型定義
export type Step = 'rule-selection' | 'file-upload' | 'check-results' | 'corrections' | 'download';

export type RuleCategory = 'format' | 'content' | 'structure' | 'style';
export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface Rule {
    id: string;
    name: string;
    description: string;
    category: RuleCategory;
    severity: Severity;
    enabled: boolean;
    pattern: string;
    message: string;
}

export interface FileInfo {
    id: string;
    name: string;
    size: number;
    type: string;
    lastModified: number;
    content?: string;
    path?: string;
}

export interface CheckResult {
    id: string;
    fileId: string;
    ruleId: string;
    line?: number;
    column?: number;
    message: string;
    severity: Severity;
    suggestion?: string;
    context?: string;
}

export interface CorrectionSuggestion {
    id: string;
    checkResultId: string;
    original: string;
    corrected: string;
    confidence: number;
    applied: boolean;
}

export interface RuleSet {
    id: string;
    name: string;
    description: string;
    rules: Rule[];
    isDefault: boolean;
}