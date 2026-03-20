import React, { useState, useCallback } from 'react';
import type { Chat } from '@google/genai';
import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { SuggestionCard } from './components/SuggestionCard';
import { ResultDisplay } from './components/ResultDisplay';
import { TemplateUploader } from './components/TemplateUploader';
import { generateTitles, startChat, generateInitialSKKN, sendFollowUpMessage, updateApiKey } from './services/geminiService';
import { SKKNState, EducationLevel } from './types';
import { Sparkles, PenTool, BookOpen, Send, Lightbulb, Settings2, FileText, Wand2 } from 'lucide-react';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ApiKeyModal } from './components/ApiKeyModal';

const App: React.FC = () => {
    const [skknState, setSkknState] = useState<SKKNState>({
        level: EducationLevel.THCS,
        grade: '6',
        subject: 'Ngữ văn',
    });
    const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);
    const [selectedTitle, setSelectedTitle] = useState<string>('');
    const [templateContent, setTemplateContent] = useState<string>('');
    const [generatedSKKN, setGeneratedSKKN] = useState<string>('');
    const [followUpPrompt, setFollowUpPrompt] = useState('');
    const [isLoadingTitles, setIsLoadingTitles] = useState<boolean>(false);
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [chatInstance, setChatInstance] = useState<Chat | null>(null);
    const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

    const handleStateChange = <K extends keyof SKKNState>(key: K, value: SKKNState[K]) => {
        setSkknState(prevState => ({ ...prevState, [key]: value }));
    };

    const handleSaveApiKey = (key: string) => {
        updateApiKey(key);
        setIsSettingsOpen(false);
    };

    const handleGetTitleSuggestions = useCallback(async () => {
        setIsLoadingTitles(true);
        setError(null);
        setSuggestedTitles([]);
        setSelectedTitle('');
        setGeneratedSKKN('');
        setChatInstance(null);
        try {
            const titles = await generateTitles(skknState.level, skknState.grade, skknState.subject);
            setSuggestedTitles(titles);
        } catch (e) {
            setError('Không thể tạo gợi ý. Vui lòng kiểm tra API Key trong phần cài đặt hoặc thử lại sau.');
            console.error(e);
        } finally {
            setIsLoadingTitles(false);
        }
    }, [skknState]);
    
    const handleGenerateSKKN = useCallback(async () => {
        if (!selectedTitle || !selectedTitle.trim()) {
            setError('Vui lòng chọn hoặc nhập một tên sáng kiến hợp lệ trước khi tạo.');
            return;
        }
        setIsGenerating(true);
        setError(null);
        setGeneratedSKKN('');

        try {
            const chat = startChat();
            setChatInstance(chat);
            const stream = await generateInitialSKKN(chat, { ...skknState, title: selectedTitle, template: templateContent });
            
            for await (const chunk of stream) {
                setGeneratedSKKN(prev => prev + chunk.text);
            }
        } catch (e) {
            setError('Đã xảy ra lỗi trong quá trình tạo SKKN. Vui lòng kiểm tra API Key hoặc thử lại.');
            console.error(e);
        } finally {
            setIsGenerating(false);
        }
    }, [selectedTitle, skknState, templateContent]);

    const handleFollowUpRequest = useCallback(async (prompt: string) => {
        if (!chatInstance || !prompt.trim() || !generatedSKKN.trim()) return;

        setIsGenerating(true);
        setError(null);
        
        try {
            const stream = await sendFollowUpMessage(chatInstance, prompt, generatedSKKN);
            
            let firstChunk = true;
            for await (const chunk of stream) {
                if (firstChunk) {
                    setGeneratedSKKN(chunk.text); // Replace content with the first chunk
                    firstChunk = false;
                } else {
                    setGeneratedSKKN(prev => prev + chunk.text); // Append subsequent chunks
                }
            }
        } catch (e) {
            setError('Đã xảy ra lỗi trong quá trình xử lý yêu cầu. Vui lòng thử lại.');
            console.error(e);
        } finally {
            setIsGenerating(false);
        }
    }, [chatInstance, generatedSKKN]);

    const handleFollowUpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (followUpPrompt.trim()) {
            handleFollowUpRequest(followUpPrompt);
            setFollowUpPrompt('');
        }
    };


    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
            <Header onOpenSettings={() => setIsSettingsOpen(true)} />
            <main className="max-w-5xl mx-auto p-4 md:p-8">
                <div className="space-y-8">
                    {/* Step 1: Configuration */}
                    <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200/60 relative overflow-hidden group hover:shadow-md transition-all duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50 pointer-events-none group-hover:bg-indigo-100 transition-colors duration-500"></div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg shadow-inner">1</div>
                                <h2 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                                    <Settings2 className="w-6 h-6 text-indigo-500" />
                                    Lựa chọn thông tin
                                </h2>
                            </div>
                            <p className="text-slate-500 mb-8 ml-14 text-sm md:text-base">Chọn cấp học, lớp và môn để AI có thể đưa ra gợi ý chính xác nhất.</p>
                            <div className="ml-0 md:ml-14">
                                <ControlPanel state={skknState} onStateChange={handleStateChange} />
                                <button
                                    onClick={handleGetTitleSuggestions}
                                    disabled={isLoadingTitles}
                                    className="mt-8 w-full md:w-auto flex items-center justify-center gap-2 bg-indigo-600 text-white font-medium py-3.5 px-8 rounded-xl hover:bg-indigo-700 transition-all duration-300 disabled:bg-indigo-300 disabled:cursor-not-allowed shadow-sm hover:shadow-md hover:shadow-indigo-500/20"
                                >
                                    {isLoadingTitles ? <LoadingSpinner/> : <Lightbulb className="w-5 h-5" />}
                                    {isLoadingTitles ? 'Đang tìm ý tưởng...' : 'Gợi ý tên Sáng kiến'}
                                </button>
                            </div>
                        </div>
                    </section>
                    
                    {error && (
                        <div className="text-red-600 bg-red-50 border border-red-200 p-4 rounded-2xl flex items-start gap-3 animate-fade-in shadow-sm">
                            <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <span className="text-red-600 font-bold text-sm">!</span>
                            </div>
                            <p className="text-sm md:text-base">{error}</p>
                        </div>
                    )}

                    {/* Step 2: Title Suggestions */}
                    {suggestedTitles.length > 0 && (
                        <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200/60 animate-fade-in relative overflow-hidden group hover:shadow-md transition-all duration-500">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50 pointer-events-none group-hover:bg-emerald-100 transition-colors duration-500"></div>
                            <div className="relative z-10">
                                <div className="flex items-center gap-4 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-lg shadow-inner">2</div>
                                    <h2 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                                        <BookOpen className="w-6 h-6 text-emerald-500" />
                                        Chọn hoặc nhập tên Sáng kiến
                                    </h2>
                                </div>
                                <p className="text-slate-500 mb-8 ml-14 text-sm md:text-base">Chọn một trong những tên dưới đây, hoặc tự nhập tên Sáng kiến của bạn vào ô bên dưới.</p>
                                <div className="ml-0 md:ml-14">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {suggestedTitles.map((title, index) => (
                                            <SuggestionCard
                                                key={index}
                                                title={title}
                                                isSelected={title === selectedTitle}
                                                onSelect={() => {
                                                    setSelectedTitle(title);
                                                    setGeneratedSKKN('');
                                                    setChatInstance(null);
                                                }}
                                            />
                                        ))}
                                    </div>
                                    <div className="mt-8 pt-8 border-t border-slate-100">
                                        <label htmlFor="custom-title" className="block text-sm font-medium text-slate-700 mb-3">
                                            Hoặc nhập/chỉnh sửa tên Sáng kiến của bạn tại đây:
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <PenTool className="h-5 w-5 text-slate-400" />
                                            </div>
                                            <input
                                                id="custom-title"
                                                type="text"
                                                value={selectedTitle}
                                                onChange={(e) => setSelectedTitle(e.target.value)}
                                                placeholder="Ví dụ: Ứng dụng sơ đồ tư duy để nâng cao hiệu quả học tập"
                                                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none shadow-sm"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Step 3: Template & Generation */}
                    {selectedTitle && (
                         <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200/60 animate-fade-in relative overflow-hidden group hover:shadow-md transition-all duration-500">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50 pointer-events-none group-hover:bg-purple-100 transition-colors duration-500"></div>
                            <div className="relative z-10">
                                <div className="flex items-center gap-4 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-lg shadow-inner">3</div>
                                    <h2 className="text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                                        <FileText className="w-6 h-6 text-purple-500" />
                                        Cung cấp dàn bài (Tùy chọn)
                                    </h2>
                                </div>
                                <p className="text-slate-500 mb-8 ml-14 text-sm md:text-base">Bạn có thể tải lên hoặc dán dàn bài chi tiết để AI viết theo ý muốn, hoặc bỏ qua để AI sử dụng mẫu chuẩn.</p>
                                <div className="ml-0 md:ml-14">
                                    <TemplateUploader onTemplateChange={setTemplateContent} />
                                    <button
                                        onClick={handleGenerateSKKN}
                                        disabled={isGenerating || !selectedTitle.trim()}
                                        className="mt-8 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium py-4 px-6 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed shadow-md hover:shadow-lg hover:shadow-indigo-500/25"
                                    >
                                        {isGenerating ? <LoadingSpinner/> : <Sparkles className="w-5 h-5" />}
                                        {isGenerating ? 'AI đang viết...' : 'Tạo Sáng kiến Kinh nghiệm'}
                                    </button>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Step 4: Result */}
                    {(isGenerating || generatedSKKN) && (
                        <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200/60 animate-fade-in hover:shadow-md transition-all duration-500">
                            <ResultDisplay 
                                content={generatedSKKN} 
                                isLoading={isGenerating} 
                                title={selectedTitle}
                            />
                        </section>
                    )}

                    {/* Step 5: Refine */}
                    {generatedSKKN && !isGenerating && (
                         <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200/60 animate-fade-in relative overflow-hidden group hover:shadow-md transition-all duration-500">
                             <div className="absolute top-0 right-0 w-64 h-64 bg-amber-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50 pointer-events-none group-hover:bg-amber-100 transition-colors duration-500"></div>
                             <div className="relative z-10">
                                 <form onSubmit={handleFollowUpSubmit}>
                                    <div className="flex items-center gap-4 mb-3">
                                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-lg shadow-inner">5</div>
                                        <label htmlFor="follow-up" className="block text-xl md:text-2xl font-bold text-slate-800 flex items-center gap-2">
                                           <Wand2 className="w-6 h-6 text-amber-500" />
                                           Hoàn thiện và Tinh chỉnh
                                        </label>
                                    </div>
                                    <p className="text-slate-500 mb-8 ml-14 text-sm md:text-base">Nhập yêu cầu của bạn để AI chỉnh sửa và viết lại toàn bộ nội dung bên trên.</p>
                                    <div className="ml-0 md:ml-14">
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const prompt = "Hãy viết dài hơn, chi tiết hơn, mở rộng các luận điểm và thêm nhiều ví dụ minh họa thực tế để đạt độ dài khoảng 15-20 trang A4.";
                                                    setFollowUpPrompt(prompt);
                                                    handleFollowUpRequest(prompt);
                                                }}
                                                className="text-xs font-medium bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full hover:bg-amber-200 transition-colors"
                                            >
                                                Làm dài hơn (15-20 trang)
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const prompt = "Hãy thêm các ví dụ minh họa thực tế, số liệu cụ thể và kịch bản sư phạm chi tiết cho từng biện pháp.";
                                                    setFollowUpPrompt(prompt);
                                                    handleFollowUpRequest(prompt);
                                                }}
                                                className="text-xs font-medium bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full hover:bg-amber-200 transition-colors"
                                            >
                                                Thêm ví dụ thực tế
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const prompt = "Hãy viết lại phần giải pháp/biện pháp chi tiết hơn, mô tả rõ cách thức tổ chức thực hiện của giáo viên và học sinh.";
                                                    setFollowUpPrompt(prompt);
                                                    handleFollowUpRequest(prompt);
                                                }}
                                                className="text-xs font-medium bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full hover:bg-amber-200 transition-colors"
                                            >
                                                Chi tiết phần giải pháp
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <textarea
                                                id="follow-up"
                                                value={followUpPrompt}
                                                onChange={(e) => setFollowUpPrompt(e.target.value)}
                                                placeholder="Ví dụ: Tăng nội dung lên khoảng 15 trang, viết chi tiết hơn về phần giải pháp..."
                                                rows={4}
                                                className="w-full p-4 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition-all outline-none resize-none shadow-sm"
                                                disabled={isGenerating}
                                            />
                                            <button
                                                type="submit"
                                                disabled={isGenerating || !followUpPrompt.trim()}
                                                className="absolute bottom-4 right-4 flex items-center justify-center gap-2 bg-amber-500 text-white font-medium py-2.5 px-5 rounded-lg hover:bg-amber-600 transition-colors duration-300 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                                            >
                                                {isGenerating ? <LoadingSpinner/> : <Send className="w-4 h-4" />}
                                                <span className="hidden sm:inline">{isGenerating ? 'Đang xử lý...' : 'Gửi yêu cầu'}</span>
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                         </section>
                    )}

                </div>
            </main>
             <footer className="text-center p-6 mt-8 text-sm text-slate-500 font-medium">
                © {new Date().getFullYear()} | Tác giả: Thầy. Võ Châu Thanh.
            </footer>
            <ApiKeyModal 
                isOpen={isSettingsOpen} 
                onClose={() => setIsSettingsOpen(false)} 
                onSave={handleSaveApiKey} 
            />
        </div>
    );
};

export default App;