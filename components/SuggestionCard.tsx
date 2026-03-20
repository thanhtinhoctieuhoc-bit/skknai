import React from 'react';

interface SuggestionCardProps {
    title: string;
    isSelected: boolean;
    onSelect: () => void;
}

export const SuggestionCard: React.FC<SuggestionCardProps> = ({ title, isSelected, onSelect }) => {
    const baseClasses = "p-4 border rounded-xl cursor-pointer transition-all duration-300 h-full flex items-center shadow-sm hover:shadow-md";
    const selectedClasses = "bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-transparent shadow-md scale-[1.02]";
    const unselectedClasses = "bg-white hover:bg-slate-50 border-slate-200 text-slate-700";
    
    return (
        <div
            onClick={onSelect}
            className={`${baseClasses} ${isSelected ? selectedClasses : unselectedClasses}`}
        >
            <p className="font-medium text-sm leading-relaxed">{title}</p>
        </div>
    );
};