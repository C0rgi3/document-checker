# Document Checker App - AI Development Agents

## プロジェクト概要
企業従業員向けの文書チェック・修正提案Webアプリケーション。
ユーザーがカスタマイズ可能なルールに基づいて、Excel/Word/PowerPointファイルの自動チェックと修正提案を行う。

## 技術スタック
- **Frontend**: React/Next.js, TypeScript, Tailwind CSS
- **Backend**: Node.js/Express
- **File Processing**: 各種ライブラリ（xlsx, docx, pptx対応）
- **状態管理**: Zustand

## 開発ガイドライン

### コーディング規約
- TypeScriptを使用し、型安全性を重視
- ESLint + Prettierでコード品質を保持
- 関数型プログラミングを優先
- コンポーネントは再利用可能な設計
- エラーハンドリングを必ず実装

### ファイル命名規則
- コンポーネント: PascalCase (`RuleSelector.tsx`)
- ユーティリティ: camelCase (`fileParser.ts`)
- 型定義: PascalCase + Type suffix (`DocumentType.ts`)
- API routes: kebab-case (`/api/check-document`)

## 主要機能とコンポーネント

### 1. ルール設定機能
**コンポーネント**: `RuleSelector`, `RuleManager`
**責務**: 
- 共通ルール・文書タイプ別ルールの設定
- ルールの保存・編集・削除・複製
- デフォルトルールの提供

### 2. ファイル処理機能
**コンポーネント**: `FileUpload`, `DocumentParser`
**責務**:
- ファイルアップロード・バリデーション
- Excel/Word/PowerPointの解析
- エラーハンドリング

### 3. チェック・修正機能
**コンポーネント**: `CorrectionList`, `PreviewModal`
**責務**:
- ルールに基づく文書チェック
- 修正提案の生成・表示
- 修正前後のプレビュー機能

### 4. 出力機能
**コンポーネント**: `FileGenerator`, `ReportGenerator`
**責務**:
- 修正済みファイルの生成
- 修正履歴レポートの作成
- ダウンロード機能

## API設計

### エンドポイント一覧
POST /api/upload - ファイルアップロード POST /api/check - 文書チェック実行 POST /api/apply-corrections - 修正適用 GET /api/download/:fileId - ファイルダウンロード GET /api/rules/default - デフォルトルール取得


## 開発時の注意事項

### セキュリティ
- ファイルアップロード時のセキュリティチェック
- XSS対策の実装
- ファイル処理時のメモリリーク対策

### パフォーマンス
- 大容量ファイル処理の最適化
- フロントエンドの状態管理効率化
- API レスポンス時間の監視

### エラーハンドリング
- 各処理段階での適切なエラーメッセージ
- ユーザーフレンドリーなエラー表示
- ログ出力の実装

## AI開発者への指示

このAgents.mdを参考に、以下の点を必ず守って開発を進めてください：

1. **要件定義書の内容を必ず反映**
2. **コーディング規約の遵守**
3. **エラーハンドリングの徹底実装**
4. **型安全性の確保**
5. **再利用可能なコンポーネント設計**
6. **パフォーマンスを考慮した実装**
7. **セキュリティ対策の実装**

コード修正時は、この文書の内容と一貫性を保ち、変更点があれば必ずこの文書も更新してください。