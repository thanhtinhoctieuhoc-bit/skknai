import React, { useState, ChangeEvent } from 'react';
import { Download, Upload, FileText } from 'lucide-react';

interface TemplateUploaderProps {
    onTemplateChange: (content: string) => void;
}

const TEMPLATE_CONTENT = `1. PHẦN MỞ ĐẦU
   - Lý do chọn đề tài
   - Mục đích nghiên cứu
   - Đối tượng và phạm vi nghiên cứu
   - Phương pháp nghiên cứu
2. PHẦN NỘI DUNG
   - Cơ sở lý luận của vấn đề
   - Thực trạng của vấn đề
   - Các giải pháp, biện pháp thực hiện
   - Kết quả, hiệu quả của sáng kiến
3. PHẦN KẾT LUẬN VÀ KIẾN NGHỊ
   - Kết luận
   - Kiến nghị`;

export const TemplateUploader: React.FC<TemplateUploaderProps> = ({ onTemplateChange }) => {
    const [fileName, setFileName] = useState<string>('');

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFileName(file.name);
            const reader = new FileReader();
            reader.onload = (event) => {
                const content = event.target?.result as string;
                onTemplateChange(content);
            };
            reader.readAsText(file);
        }
    };
    
    const downloadTemplate = () => {
        const blob = new Blob([TEMPLATE_CONTENT], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mau_dan_bai_skkn.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Download Template */}
                <button onClick={downloadTemplate} className="w-full flex items-center justify-center gap-2 bg-white text-slate-700 font-medium py-3 px-4 rounded-xl hover:bg-slate-50 transition-all duration-300 border border-slate-200 shadow-sm hover:shadow-md">
                    <Download className="w-4 h-4" />
                    Tải về dàn bài mẫu
                </button>
                
                {/* Upload Template */}
                <label className="w-full flex items-center justify-center gap-2 bg-white text-slate-700 font-medium py-3 px-4 rounded-xl hover:bg-slate-50 transition-all duration-300 border border-slate-200 shadow-sm hover:shadow-md cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span className="truncate max-w-[200px]">{fileName || 'Tải lên dàn bài của bạn (.txt)'}</span>
                    <input type="file" className="hidden" accept=".txt,.md" onChange={handleFileChange} />
                </label>
            </div>
            
            {/* Paste Template */}
            <div className="relative">
                <div className="absolute top-4 left-4 pointer-events-none">
                    <FileText className="w-5 h-5 text-slate-400" />
                </div>
                <textarea
                    onChange={(e) => onTemplateChange(e.target.value)}
                    placeholder="... hoặc dán nội dung dàn bài của bạn vào đây."
                    rows={6}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all outline-none resize-none"
                />
            </div>
        </div>
    );
};