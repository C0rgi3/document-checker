import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Document Checker',
    description: '企業従業員向けの文書チェック・修正提案アプリケーション',
    keywords: ['document', 'checker', 'excel', 'word', 'powerpoint', 'validation'],
    authors: [{ name: 'Document Checker Team' }],
};

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ja">
            <body style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                <div className="min-h-screen bg-gray-50">
                    <header className="bg-white border-b border-gray-200">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="flex justify-between items-center h-16">
                                <div className="flex items-center">
                                    <h1 className="text-xl font-semibold text-gray-900">
                                        Document Checker
                                    </h1>
                                </div>
                                <div className="text-sm text-gray-500">
                                    文書チェック・修正提案ツール
                                </div>
                            </div>
                        </div>
                    </header>
                    
                    <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                        {children}
                    </main>
                    
                    <footer className="bg-white border-t border-gray-200 mt-auto">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                            <div className="text-center text-sm text-gray-500">
                                © 2025 Document Checker. All rights reserved.
                            </div>
                        </div>
                    </footer>
                </div>
            </body>
        </html>
    );
}