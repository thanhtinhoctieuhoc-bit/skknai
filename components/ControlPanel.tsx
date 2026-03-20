import React, { useMemo } from 'react';
import { SKKNState, EducationLevel } from '../types';
import { EDUCATION_DATA } from '../constants';

interface ControlPanelProps {
    state: SKKNState;
    onStateChange: <K extends keyof SKKNState>(key: K, value: SKKNState[K]) => void;
}

const SelectInput: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }> = ({ label, value, onChange, options }) => (
    <div className="flex-1">
        <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
        <select
            value={value}
            onChange={onChange}
            className="w-full p-3 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all outline-none shadow-sm"
        >
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);


export const ControlPanel: React.FC<ControlPanelProps> = ({ state, onStateChange }) => {
    const currentData = useMemo(() => EDUCATION_DATA[state.level], [state.level]);

    const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newLevel = e.target.value as EducationLevel;
        const newLevelData = EDUCATION_DATA[newLevel];
        onStateChange('level', newLevel);
        onStateChange('grade', newLevelData.grades[0]);
        onStateChange('subject', newLevelData.subjects[0]);
    };

    return (
        <div className="flex flex-col md:flex-row gap-6">
            <SelectInput 
                label="Cấp học"
                value={state.level}
                onChange={handleLevelChange}
                options={Object.values(EducationLevel)}
            />
            <SelectInput 
                label="Lớp"
                value={state.grade}
                onChange={(e) => onStateChange('grade', e.target.value)}
                options={currentData.grades}
            />
            <SelectInput 
                label="Môn học"
                value={state.subject}
                onChange={(e) => onStateChange('subject', e.target.value)}
                options={currentData.subjects}
            />
        </div>
    );
};