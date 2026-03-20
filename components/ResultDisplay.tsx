import React, { useState, useMemo } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import { Copy, Check, Download, FileText, FileCheck, CloudUpload } from 'lucide-react';
import { saveSKKNToFirebase } from '../firebase';

interface ResultDisplayProps {
    content: string;
    isLoading: boolean;
    title: string;
}

// Giảm số từ/trang xuống 350 vì format SKKN thường dãn dòng 1.5 và nhiều đoạn ngắn
const WORDS_PER_PAGE = 350; 

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ content, isLoading, title }) => {
    const [copyButtonText, setCopyButtonText] = useState('Sao chép nội dung');
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const { plainText, formattedHtml } = useMemo(() => {
        const htmlString = content
            .split('\n')
            .map((line) => {
                 const pStyle = 'margin: 6pt 0; text-align: justify; line-height: 1.5; font-family: "Times New Roman", Times, serif; font-size: 14pt;';
                 const primaryListStyle = `margin: 6pt 0 6pt 1.27cm; text-indent: -0.63cm;`; // Thụt lề treo cho danh sách
                 const boldStyle = 'font-weight: bold;';

                 let cleanLine = line.replace(/"/g, ''); 
                 const trimmedLine = cleanLine.trim();

                // Headings (H1, H2, H3)
                if (trimmedLine.startsWith('#')) {
                    const level = trimmedLine.match(/^#+/)?.[0].length || 1;
                    const text = trimmedLine.replace(/^#+\s*/, '').replace(/\*/g, '').trim();
                    const fontSize = level === 1 ? '16pt' : level === 2 ? '14pt' : '14pt';
                    const textTransform = level === 1 ? 'text-transform: uppercase;' : '';
                    // Dùng h1, h2, h3 để Word nhận diện mục lục
                    return `<h${level} style="margin: 18pt 0 12pt 0; text-align: left; font-family: 'Times New Roman'; font-weight: bold; font-size: ${fontSize}; ${textTransform}">${text}</h${level}>`;
                }

                // Bold lines (emphasis or manual headers)
                if ((trimmedLine.startsWith('***') && trimmedLine.endsWith('***')) || (trimmedLine.startsWith('**') && trimmedLine.endsWith('**'))) {
                    const text = trimmedLine.replace(/^\*+/, '').replace(/\*+$/, '').replace(/\*/g, '').trim();
                    return `<p style="${pStyle} ${boldStyle}">${text}</p>`;
                }

                // List items - bullet points
                if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
                    const text = trimmedLine.slice(2).replace(/\*/g, '');
                    return `<p style="${pStyle} ${primaryListStyle}">• ${text}</p>`;
                }

                if (trimmedLine.startsWith('+ ')) {
                    const text = trimmedLine.slice(2).replace(/\*/g, '');
                    return `<p style="${pStyle} margin-left: 1.9cm; text-indent: -0.63cm;">- ${text}</p>`;
                }
                
                // Numbered lists lines like "1. ", "a) "
                if (/^\d+\.\s/.test(trimmedLine) || /^[a-z]\)\s/.test(trimmedLine)) {
                     // Kiểm tra xem có phải tiêu đề mục nhỏ không (VD: 1. Lý do...) để in đậm
                     const isSectionHeader = /^\d+\.\s+[A-ZÀ-Ỹ]/.test(trimmedLine);
                     let text = trimmedLine.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\*(.*?)\*/g, '<i>$1</i>');
                     return `<p style="${pStyle} ${isSectionHeader ? boldStyle : ''}">${text}</p>`;
                }

                // Horizontal Rule - REMOVE THE BORDER COMPLETELY
                if (trimmedLine === '---' || trimmedLine === '***') {
                    // Trả về div rỗng có khoảng cách, KHÔNG có border
                    return `<div style="margin-bottom: 24pt;"></div>`;
                }
                
                if (trimmedLine === '') {
                    return ``;
                }
                
                // Regular paragraph logic
                let regularText = cleanLine;
                regularText = regularText.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>'); // Bold
                regularText = regularText.replace(/\*(.*?)\*/g, '<i>$1</i>');     // Italic
                
                return `<p style="${pStyle}">${regularText}</p>`;
            })
            .join('');

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlString.replace(/<p.*?>/g, '').replace(/<\/p>/g, '\n').replace(/<h.*?>/g, '').replace(/<\/h.>/g, '\n').replace(/<div.*?>/g, '').replace(/<\/div>/g, '\n');
        const text = tempDiv.textContent || tempDiv.innerText || "";

        return { plainText: text, formattedHtml: htmlString };
    }, [content]);

    const pageEstimate = useMemo(() => {
        if (!plainText) return '0.0';
        const wordCount = plainText.trim().split(/\s+/).filter(Boolean).length;
        if (wordCount < 50) return '0.0'; 
        const estimate = wordCount / WORDS_PER_PAGE;
        return Math.max(0.1, estimate).toFixed(1);
    }, [plainText]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(plainText).then(() => {
            setCopyButtonText('Đã sao chép!');
            setTimeout(() => setCopyButtonText('Sao chép nội dung'), 2000);
        });
    };
    
    const isCopied = copyButtonText === 'Đã sao chép!';

    const downloadAsFile = (type: 'html' | 'doc') => {
         const safeTitle = title.replace(/[^a-z0-9à-ỹ\s]/gi, '').replace(/\s+/g, '_').substring(0, 50);
         
         const docContent = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset="utf-8">
                <title>${title}</title>
                <style>
                    /* Font và định dạng chuẩn văn bản hành chính */
                    body { font-family: 'Times New Roman', serif; font-size: 14pt; line-height: 1.5; tab-interval: 1.27cm; }
                    p { margin: 6pt 0; text-align: justify; }
                    h1 { font-size: 16pt; font-weight: bold; text-transform: uppercase; margin: 24pt 0 12pt 0; text-align: left; }
                    h2 { font-size: 14pt; font-weight: bold; margin: 18pt 0 6pt 0; text-align: left; }
                    h3 { font-size: 14pt; font-weight: bold; font-style: italic; margin: 12pt 0 6pt 0; text-align: left; }
                    /* Loại bỏ đường kẻ ngang khi in/xuất file */
                    hr { display: none; border: 0; }
                    @page { 
                        size: A4; 
                        margin: 2.54cm 2.54cm 2.54cm 3cm; /* Lề chuẩn: Trên-Dưới-Phải 2.54cm, Trái 3cm */
                        mso-page-orientation: portrait; 
                    }
                </style>
            </head>
            <body>
                <div style="text-align: center; margin-bottom: 36pt;">
                    <p style="text-align: center; font-weight: bold; text-transform: uppercase; font-size: 16pt;">${title}</p>
                </div>
                ${formattedHtml}
            </body>
            </html>
        `;

        const mimeType = type === 'doc' ? 'application/msword' : 'text/html';
        const extension = type === 'doc' ? 'doc' : 'html';

        const blob = new Blob(['\ufeff', docContent], { type: `${mimeType};charset=utf-8` });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${safeTitle}.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleSaveToFirebase = async () => {
        if (!content) return;
        setIsSaving(true);
        setSaveStatus('idle');
        try {
            await saveSKKNToFirebase(title, content, plainText);
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (error) {
            console.error("Failed to save:", error);
            setSaveStatus('error');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } finally {
            setIsSaving(false);
        }
    };
    
    return (
        <div className="space-y-6 relative z-10">
             <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-y-4 mb-2">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center font-bold text-lg shadow-inner">4</div>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <FileCheck className="w-6 h-6 text-teal-500" />
                        Kết quả Sáng kiến Kinh nghiệm
                    </h2>
                </div>
                {parseFloat(pageEstimate) > 0 && (
                    <div className="text-sm font-medium text-teal-700 bg-teal-50 px-4 py-2 rounded-xl border border-teal-100 shrink-0 flex items-center gap-2 shadow-sm">
                        <FileText className="w-4 h-4 text-teal-500" />
                        Ước tính: <span className="font-bold text-teal-800">{pageEstimate}</span> trang A4
                    </div>
                )}
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap gap-4 ml-0 md:ml-14">
                 <button 
                    onClick={copyToClipboard}
                    disabled={isCopied}
                    className={`w-full sm:w-auto flex-1 flex items-center justify-center gap-2 font-medium py-3 px-4 rounded-xl transition-all duration-300 ${
                        isCopied
                        ? 'bg-emerald-500 text-white cursor-not-allowed shadow-sm'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm hover:shadow-md'
                    }`}
                >
                    {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copyButtonText}</span>
                </button>
                 <button 
                    onClick={() => downloadAsFile('html')}
                    className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 bg-white text-slate-700 font-medium py-3 px-4 rounded-xl hover:bg-slate-50 transition-all duration-300 border border-slate-200 shadow-sm hover:shadow-md"
                >
                    <Download className="w-4 h-4" />
                    <span>Tải HTML</span>
                </button>
                <button 
                    onClick={() => downloadAsFile('doc')}
                    className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-medium py-3 px-4 rounded-xl hover:from-teal-600 hover:to-emerald-600 transition-all duration-300 shadow-sm hover:shadow-md"
                >
                    <FileText className="w-4 h-4" />
                    <span>Tải File Word</span>
                </button>
                <button 
                    onClick={handleSaveToFirebase}
                    disabled={isSaving || !content || isLoading}
                    className={`w-full sm:w-auto flex-1 flex items-center justify-center gap-2 font-medium py-3 px-4 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md ${
                        saveStatus === 'success' 
                        ? 'bg-emerald-500 text-white' 
                        : saveStatus === 'error'
                        ? 'bg-red-500 text-white'
                        : 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300'
                    }`}
                >
                    {isSaving ? <LoadingSpinner /> : saveStatus === 'success' ? <Check className="w-4 h-4" /> : <CloudUpload className="w-4 h-4" />}
                    <span>
                        {isSaving ? 'Đang lưu...' : saveStatus === 'success' ? 'Đã lưu!' : saveStatus === 'error' ? 'Lỗi lưu' : 'Lưu lên Đám mây'}
                    </span>
                </button>
            </div>
             <div className="p-4 md:p-6 border border-slate-200/60 rounded-3xl bg-slate-50/50 ml-0 md:ml-14 shadow-inner">
                <div 
                    className="bg-white shadow-sm border border-slate-200/60 rounded-2xl p-6 md:p-10 max-w-none prose prose-slate prose-headings:font-bold prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg"
                    style={{
                        fontFamily: "'Times New Roman', Times, serif",
                        fontSize: '14pt',
                        lineHeight: 1.6,
                        minHeight: '29.7cm', 
                        textAlign: 'justify',
                        maxWidth: '100%',
                    }}
                >
                    {isLoading && (
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-indigo-600 flex items-center gap-2">
                                    <LoadingSpinner className="animate-spin h-4 w-4" />
                                    AI đang hoàn thiện và tinh chỉnh nội dung...
                                </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden relative">
                                <div className="bg-indigo-500 h-2 rounded-full absolute top-0 left-0 w-1/2 animate-progress-indeterminate"></div>
                            </div>
                        </div>
                    )}
                    {isLoading && !content && (
                        <div className="flex flex-col justify-center items-center h-full text-slate-500 py-10 gap-4">
                           <span className="text-sm font-medium animate-pulse">Quá trình này có thể mất vài phút để đạt độ dài và chất lượng tốt nhất...</span>
                        </div>
                    )}
                    <div dangerouslySetInnerHTML={{ __html: formattedHtml }} />
                    {isLoading && content && <div className="inline-block w-2.5 h-5 bg-indigo-500 animate-pulse ml-1 rounded-sm"></div>}
                </div>
            </div>
        </div>
    );
};
