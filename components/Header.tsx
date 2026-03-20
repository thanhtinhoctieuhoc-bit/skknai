import React from 'react';
import { Settings } from 'lucide-react';

interface HeaderProps {
    onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
    return (
        <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-200 sticky top-0 z-40">
            <div className="max-w-5xl mx-auto py-4 px-4 md:px-8 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                    </div>
                    <div>
                        <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
                            SKKN <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500">AI Creator</span>
                        </h1>
                        <p className="text-slate-500 text-xs md:text-sm font-medium">Tác giả: Thầy Võ Châu Thanh</p>
                    </div>
                </div>
                <button 
                    onClick={onOpenSettings}
                    className="p-2.5 rounded-full hover:bg-slate-100 transition-all text-slate-500 hover:text-blue-600 hover:shadow-sm"
                    title="Cài đặt API Key"
                >
                    <Settings className="w-5 h-5" />
                </button>
            </div>
        </header>
    );
};