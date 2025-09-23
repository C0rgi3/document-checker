import { create } from 'zustand';
import { FileInfo, Rule, CheckResult, Step } from '@/types';

interface AppState {
    // ステップ管理
    currentStep: Step;
    setCurrentStep: (step: Step) => void;
    
    // ルール管理
    selectedRuleSet: string | null;
    setSelectedRuleSet: (ruleSet: string | null) => void;
    customRules: Rule[];
    setCustomRules: (rules: Rule[]) => void;
    addCustomRule: (rule: Rule) => void;
    removeCustomRule: (ruleId: string) => void;
    
    // ファイル管理
    files: FileInfo[];
    setFiles: (files: FileInfo[]) => void;
    addFile: (file: FileInfo) => void;
    removeFile: (fileId: string) => void;
    
    // チェック結果管理
    checkResults: CheckResult[];
    setCheckResults: (results: CheckResult[]) => void;
    
    // エラー管理
    errors: string[];
    setErrors: (errors: string[]) => void;
    addError: (error: string) => void;
    clearErrors: () => void;
    
    // UI状態
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    
    // 設定
    settings: {
        autoCorrect: boolean;
        strictMode: boolean;
        language: 'ja' | 'en';
    };
    setSettings: (settings: Partial<AppState['settings']>) => void;
}

// デフォルトルールセット
const defaultRuleSets = {
    basic: [
        {
            id: 'basic-1',
            name: '文字化け検出',
            description: '文字化けや不正な文字を検出します',
            category: 'format' as const,
            severity: 'high' as const,
            enabled: true,
            pattern: '[\uFFFD\u0000-\u001F\u007F-\u009F]',
            message: '文字化けまたは不正な文字が検出されました'
        },
        {
            id: 'basic-2',
            name: '全角スペース検出',
            description: '全角スペースを検出します',
            category: 'format' as const,
            severity: 'medium' as const,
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
            category: 'content' as const,
            severity: 'medium' as const,
            enabled: true,
            pattern: '(である|だ)(?![。、])',
            message: 'ビジネス文書では丁寧語の使用を推奨します'
        },
        {
            id: 'business-2',
            name: '日付形式統一',
            description: '日付形式が統一されているかチェックします',
            category: 'format' as const,
            severity: 'low' as const,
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
            category: 'content' as const,
            severity: 'high' as const,
            enabled: true,
            pattern: '参考文献|引用|出典',
            message: '参考文献の形式を確認してください'
        },
        {
            id: 'academic-2',
            name: '図表番号',
            description: '図表に適切な番号が付けられているかチェックします',
            category: 'structure' as const,
            severity: 'medium' as const,
            enabled: true,
            pattern: '(図|表)\\s*\\d+',
            message: '図表番号の形式を統一してください'
        }
    ]
};

export const useStore = create<AppState>((set, get) => ({
    // 初期状態
    currentStep: 'rule-selection',
    selectedRuleSet: null,
    customRules: [],
    files: [],
    checkResults: [],
    errors: [],
    isLoading: false,
    settings: {
        autoCorrect: false,
        strictMode: false,
        language: 'ja'
    },

    // アクション
    setCurrentStep: (step: Step) => set({ currentStep: step }),
    
    setSelectedRuleSet: (ruleSet: string | null) => set({ selectedRuleSet: ruleSet }),
    
    setCustomRules: (rules: Rule[]) => set({ customRules: rules }),
    
    addCustomRule: (rule: Rule) => set((state) => ({
        customRules: [...state.customRules, rule]
    })),
    
    removeCustomRule: (ruleId: string) => set((state) => ({
        customRules: state.customRules.filter(rule => rule.id !== ruleId)
    })),
    
    setFiles: (files: FileInfo[]) => set({ files }),
    
    addFile: (file: FileInfo) => set((state) => ({
        files: [...state.files, file]
    })),
    
    removeFile: (fileId: string) => set((state) => ({
        files: state.files.filter(file => file.id !== fileId)
    })),
    
    setCheckResults: (results: CheckResult[]) => set({ checkResults: results }),
    
    setErrors: (errors: string[]) => set({ errors }),
    
    addError: (error: string) => set((state) => ({
        errors: [...state.errors, error]
    })),
    
    clearErrors: () => set({ errors: [] }),
    
    setIsLoading: (loading: boolean) => set({ isLoading: loading }),
    
    setSettings: (newSettings: Partial<AppState['settings']>) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
    }))
}));

// デフォルトルールセットを取得する関数
export const getDefaultRules = (ruleSetName: keyof typeof defaultRuleSets): Rule[] => {
    return defaultRuleSets[ruleSetName] || [];
};

// 利用可能なルールセット一覧
export const availableRuleSets = [
    { id: 'basic', name: '基本チェック', description: '文字化けや基本的な書式をチェック' },
    { id: 'business', name: 'ビジネス文書', description: 'ビジネス文書に適した内容をチェック' },
    { id: 'academic', name: '学術文書', description: '学術文書の形式をチェック' }
] as const;