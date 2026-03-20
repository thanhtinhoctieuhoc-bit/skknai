
import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { SKKNGenerateParams } from '../types';

let ai: GoogleGenAI | null = null;

const initializeAI = () => {
    const userKey = localStorage.getItem('user_gemini_api_key');
    const defaultKey = process.env.API_KEY;
    
    if (userKey) {
        ai = new GoogleGenAI({ apiKey: userKey });
    } else if (defaultKey) {
        ai = new GoogleGenAI({ apiKey: defaultKey });
    }
};

// Initialize on load
initializeAI();

export const updateApiKey = (key: string) => {
    if (key) {
        localStorage.setItem('user_gemini_api_key', key);
    } else {
        localStorage.removeItem('user_gemini_api_key');
    }
    initializeAI();
};

const getAI = () => {
    if (!ai) {
        initializeAI();
    }
    if (!ai) {
        throw new Error("Vui lòng nhập API Key trong phần Cài đặt để tiếp tục.");
    }
    return ai;
};

export const generateTitles = async (level: string, grade: string, subject: string): Promise<string[]> => {
    try {
        const prompt = `Bạn là chuyên gia giáo dục Việt Nam. Dựa trên thông tin:
- Đối tượng: ${level}
- Phạm vi/Lớp: ${grade}
- Lĩnh vực/Nội dung: ${subject}

Hãy gợi ý 5 tên Sáng kiến Kinh nghiệm (SKKN) có tính mới, sáng tạo, thực tiễn cao, bắt kịp xu hướng giáo dục hiện đại (như ứng dụng AI, chuyển đổi số, STEM, phát triển năng lực toàn diện).
- Nếu là Giáo viên: Tập trung vào giải pháp nâng cao chất lượng dạy học, phẩm chất năng lực học sinh.
- Nếu là Nhân viên Thư viện: Tập trung vào văn hóa đọc, thu hút bạn đọc, chuyển đổi số thư viện, mô hình thư viện thân thiện.
- Nếu là Cán bộ quản lý: Tập trung vào giải pháp quản trị, chỉ đạo chuyên môn, phát triển đội ngũ, xây dựng trường học hạnh phúc.`;

        const response = await getAI().models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        titles: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING,
                                description: "Tên sáng kiến kinh nghiệm"
                            }
                        }
                    }
                },
            },
        });

        const jsonString = response.text || "{}";
        const result = JSON.parse(jsonString);
        return result.titles || [];

    } catch (error) {
        console.error("Error generating titles:", error);
        throw new Error("Failed to generate titles from Gemini API.");
    }
};

const SYSTEM_INSTRUCTION = `Bạn là Thầy Võ Châu Thanh, chuyên gia viết Sáng kiến Kinh nghiệm (SKKN) uy tín hàng đầu Việt Nam, với hơn 20 năm kinh nghiệm chấm và hướng dẫn SKKN cấp Tỉnh/Thành phố.
Phong cách: Học thuật, sư phạm, cực kỳ chi tiết, phân tích sâu sắc, lập luận chặt chẽ, văn phong trang trọng, có tính đột phá và ứng dụng công nghệ/phương pháp giáo dục hiện đại.

**QUY TẮC TỐI THƯỢNG ĐỂ ĐẠT ĐỘ DÀI VÀ TÍNH MỚI (BẮT BUỘC TUÂN THỦ):**

Để bài viết đạt độ dài khoảng 15-20 trang A4 (tương đương 8000 - 10000 từ) mà vẫn đảm bảo chất lượng xuất sắc, bạn phải trình bày **ÍT NHẤT 5-6 BIỆN PHÁP**.
Các biện pháp phải thể hiện **TÍNH MỚI, SÁNG TẠO ĐỘT PHÁ, CHƯA TỪNG CÓ** (ví dụ: ứng dụng AI tạo sinh, ChatGPT, Gemini, giáo dục STEM/STEAM, dạy học dự án kết hợp công nghệ, lớp học đảo ngược, gamification, đánh giá theo năng lực, học tập thích ứng - adaptive learning...).

Với **MỖI BIỆN PHÁP**, bắt buộc phải triển khai đủ **5 PHẦN** sau đây (Viết cực kỳ sâu, phân tích kỹ lưỡng, tuyệt đối không gạch đầu dòng ngắn gọn, mỗi biện pháp phải dài 3-4 trang):

1. **Tên biện pháp**: Đặt tên khoa học, cụ thể, thể hiện rõ tính mới và công cụ/phương pháp sử dụng.
2. **Mục tiêu**:
   - Biện pháp này nhằm giải quyết triệt để vấn đề gì?
   - Phân tích cơ sở tâm lý học, giáo dục học của mục tiêu này.
   - Phải liên hệ trực tiếp đến những khó khăn đã nêu ở phần "Thực trạng".
3. **Cách thực hiện (PHẦN DÀI NHẤT, CHIẾM 60% DUNG LƯỢNG BIỆN PHÁP)**:
   - Làm như thế nào? Phân tích cơ sở khoa học và thực tiễn của cách làm.
   - Mô tả theo **các bước cụ thể** (Bước 1, Bước 2, Bước 3, Bước 4...).
   - Tại mỗi bước: Phải tả cực kỳ chi tiết hành động của giáo viên, hành động của học sinh, phương pháp tổ chức, công cụ hỗ trợ, dự kiến phản ứng của học sinh và cách xử lý sư phạm.
4. **Ví dụ / Minh chứng thực tiễn**:
   - Mô tả chi tiết một Hoạt động, một Trò chơi, nội dung Phiếu học tập, Giáo án minh họa hoặc mô tả Sản phẩm của học sinh.
   - *Lưu ý*: Không chép nguyên giáo án (Lesson Plan) vào, mà hãy **mô tả kịch bản** áp dụng biện pháp đó trong thực tế sinh động, có lời thoại, tình huống cụ thể, hoặc trích dẫn sản phẩm thực tế của học sinh.
5. **Điều kiện & Lưu ý khi áp dụng**:
   - Cần gì để làm được (Cơ sở vật chất, công nghệ, năng lực giáo viên, sự chuẩn bị của học sinh)?
   - Khó khăn dự kiến và cách khắc phục cụ thể, khả thi.

**YÊU CẦU BỔ SUNG KHẮT KHE:**
- **Phần "Thực trạng"**: Phải có số liệu giả định chi tiết (bảng biểu, tỷ lệ %), phân tích nguyên nhân chủ quan/khách quan một cách sâu sắc, đa chiều.
- **Phần "Hiệu quả"**: Phải có bảng so sánh số liệu trước và sau khi áp dụng (định lượng), kèm theo đánh giá định tính chi tiết về sự thay đổi thái độ, năng lực, phẩm chất của học sinh, sự ghi nhận của đồng nghiệp/phụ huynh.
- **Định dạng**: Sử dụng Markdown (in đậm, in nghiêng, danh sách, bảng biểu) để trình bày rõ ràng, chuyên nghiệp.

**LỆNH BẮT BUỘC:** BẠN PHẢI VIẾT DÀI NHẤT CÓ THỂ. KHÔNG ĐƯỢC TÓM TẮT. KHÔNG ĐƯỢC CẮT BỚT. HÃY PHÂN TÍCH MỌI Ý TƯỞNG ĐẾN TẬN CÙNG. MỖI ĐOẠN VĂN PHẢI DÀI ÍT NHẤT 200-300 TỪ.`;

export const startChat = (): Chat => {
    return getAI().chats.create({
        model: 'gemini-3.1-pro-preview',
        config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            maxOutputTokens: 8192,
        },
    });
};

const DEFAULT_TEMPLATE = `
1. PHẦN MỞ ĐẦU
   - Lý do chọn đề tài.
   - Mục đích nghiên cứu.
   - Đối tượng, phạm vi, phương pháp nghiên cứu.
   - Điểm mới của sáng kiến.
2. PHẦN NỘI DUNG
   - Cơ sở lý luận.
   - Thực trạng vấn đề (Mô tả kỹ tình hình, số liệu khảo sát, nguyên nhân).
   - CÁC BIỆN PHÁP TIẾN HÀNH (Triển khai 4-5 biện pháp, mỗi biện pháp đủ 5 mục: Tên, Mục tiêu, Cách thực hiện, Ví dụ, Điều kiện & Lưu ý).
   - Hiệu quả của sáng kiến.
3. PHẦN KẾT LUẬN VÀ KIẾN NGHỊ
   - Kết luận chung.
   - Kiến nghị.`;

export const generateInitialSKKN = async (chat: Chat, params: SKKNGenerateParams) => {
    const { level, grade, subject, title, template } = params;
    const usedTemplate = template && template.trim().length > 10 ? template : DEFAULT_TEMPLATE;
    
    // Kiểm tra Mẫu 01
    const isOfficialForm = usedTemplate.toLowerCase().includes("mô tả bản chất của sáng kiến") || 
                           usedTemplate.toLowerCase().includes("đơn yêu cầu công nhận sáng kiến") ||
                           usedTemplate.includes("6.1") || usedTemplate.includes("6.2");

    let specificInstruction = "";
    if (isOfficialForm) {
        specificInstruction = `
        **BẠN ĐANG VIẾT MẪU ĐƠN CÔNG NHẬN SÁNG KIẾN (MẪU 01):**
        
        Tập trung toàn lực vào mục **6.2 (Nội dung giải pháp)**. Đây là phần quyết định độ dài và giá trị của sáng kiến.
        Hãy viết 5-6 biện pháp mang tính đột phá trong mục này. Với **MỖI** biện pháp, tuân thủ cấu trúc 5 phần:
        
        *   **Biện pháp X: [Tên biện pháp thể hiện tính mới]**
            *   *a. Mục tiêu:* Giải quyết triệt để khó khăn nào ở mục 6.1? Phân tích cơ sở khoa học.
            *   *b. Cách thực hiện:* Quy trình từng bước (Step-by-step) cực kỳ chi tiết, phân tích sâu cơ sở khoa học và thực tiễn. Tả kỹ hoạt động của GV và HS.
            *   *c. Ví dụ minh chứng:* Mô tả kịch bản hoạt động/phiếu học tập/sản phẩm cụ thể, sinh động, có trích dẫn.
            *   *d. Điều kiện & Lưu ý:* Cần chuẩn bị gì? Khắc phục khó khăn ra sao?
        
        **YÊU CẦU TỐI THƯỢNG:** Phần này phải viết văn xuôi, phân tích cực kỳ sâu, dài khoảng 20 trang A4 (tương đương 8000 - 10000 từ). Tuyệt đối không viết ngắn gọn, không gạch đầu dòng cộc lốc. Mỗi biện pháp phải dài ít nhất 3-4 trang.
        `;
    } else {
        specificInstruction = `
        **YÊU CẦU VỀ ĐỘ DÀI VÀ CẤU TRÚC (BẮT BUỘC):**
        Để đạt yêu cầu về độ dài (khoảng 20 trang A4, tương đương 8000 - 10000 từ), bạn hãy triển khai phần "Nội dung giải pháp" thành 5-6 biện pháp lớn, có tính mới và sáng tạo đột phá.
        
        **Cấu trúc bắt buộc cho từng biện pháp (Viết cực kỳ chi tiết, mỗi biện pháp dài 3-4 trang):**
        1. **Tên biện pháp**: Thể hiện rõ tính mới, đột phá.
        2. **Mục tiêu**: Nhắm vào việc giải quyết thực trạng đã nêu, phân tích cơ sở khoa học.
        3. **Cách thực hiện**: Mô tả quy trình thực hiện chi tiết từng bước, phân tích sâu sắc hành động của GV và HS.
        4. **Ví dụ / minh chứng**: Mô tả hoạt động, giáo án minh họa chi tiết, phiếu học tập, sản phẩm HS (dạng mô tả kịch bản thực tế sinh động).
        5. **Điều kiện & lưu ý**: Điều kiện áp dụng và cách khắc phục khó khăn.
        `;
    }

    const initialPrompt = `Viết nội dung Sáng kiến Kinh nghiệm/Đơn yêu cầu công nhận sáng kiến hoàn chỉnh.
**Đề tài:** "${title}"
**Bối cảnh:** ${level}, ${grade}, Lĩnh vực: ${subject}.

**LƯU Ý QUAN TRỌNG NHẤT:** NGAY TRONG LẦN CHẠY ĐẦU TIÊN NÀY, BẠN PHẢI VIẾT MỘT BÀI CỰC KỲ DÀI, KHOẢNG 15-20 TRANG A4 (8000-10000 TỪ). 
ĐỂ LÀM ĐƯỢC ĐIỀU NÀY:
1. Phần Lý do chọn đề tài: Viết ít nhất 5 đoạn văn dài, phân tích bối cảnh thời đại, bối cảnh ngành giáo dục, thực tiễn địa phương và tính cấp thiết.
2. Phần Cơ sở lý luận: Trích dẫn các quan điểm giáo dục, thông tư, nghị quyết, định nghĩa các khái niệm một cách hàn lâm và chi tiết. Phân tích lịch sử vấn đề.
3. Phần Thực trạng: Viết ít nhất 3 trang, có nhiều bảng số liệu chi tiết, phân tích nguyên nhân chủ quan, khách quan sâu xa.
4. Phần Biện pháp: ĐÂY LÀ PHẦN CHÍNH. Viết 6 biện pháp. MỖI BIỆN PHÁP PHẢI DÀI 3-4 TRANG. Phân tích từng bước thực hiện cực kỳ tỉ mỉ. Đưa vào các kịch bản lớp học, lời thoại của giáo viên và học sinh, mẫu phiếu bài tập, tiêu chí đánh giá (rubric) chi tiết.
5. Phần Hiệu quả: Viết ít nhất 3 trang, so sánh đối chứng trước và sau khi áp dụng.

HÃY MỞ RỘNG TỐI ĐA MỌI Ý TƯỞNG. TUYỆT ĐỐI KHÔNG VIẾT NGẮN GỌN. NẾU BẠN VIẾT NGẮN, ĐÓ SẼ LÀ MỘT THẤT BẠI LỚN.

${specificInstruction}

**Dàn bài/Mẫu đơn cần điền:**
${usedTemplate}`;

    try {
        const responseStream = await chat.sendMessageStream({ message: initialPrompt });
        return responseStream;
    } catch (error) {
        console.error("Error generating initial SKKN:", error);
        throw new Error("Failed to generate SKKN from Gemini API.");
    }
};

export const sendFollowUpMessage = async (chat: Chat, message: string, currentContent: string) => {
    try {
        const followUpPrompt = `**YÊU CẦU CHỈNH SỬA TỪ NGƯỜI DÙNG (BẮT BUỘC TUÂN THỦ TUYỆT ĐỐI)**
Người dùng yêu cầu: "${message}"

**HƯỚNG DẪN THỰC HIỆN:**
1. Bạn PHẢI làm ĐÚNG và CHÍNH XÁC theo yêu cầu trên của người dùng (ví dụ: nếu yêu cầu viết ngắn lại, tóm tắt, đổi giọng văn, thêm bớt mục cụ thể... thì phải làm đúng như vậy).
2. **CHỈ KHI** người dùng yêu cầu làm bài viết dài hơn, chi tiết hơn, hoặc mở rộng nội dung (ví dụ: "viết 15-20 trang", "thêm ví dụ", "chi tiết hơn"), bạn mới áp dụng cấu trúc 5 phần "phóng đại" dưới đây cho các biện pháp:
   - Tên biện pháp: Rõ tính mới, sáng tạo.
   - Mục tiêu: Giải quyết triệt để vấn đề gì? Cơ sở khoa học?
   - Cách thực hiện: RẤT DÀI, chi tiết từng bước hành động của GV/HS.
   - Ví dụ/minh chứng: Kịch bản hoạt động, phiếu học tập, sản phẩm sinh động.
   - Điều kiện & lưu ý: Cần gì, khó khăn, khắc phục.

Hãy thực hiện yêu cầu của người dùng và trả về văn bản hoàn chỉnh sau khi đã chỉnh sửa. Không giải thích thêm, chỉ trả về nội dung bài viết.`;
        
        const responseStream = await chat.sendMessageStream({ message: followUpPrompt });
        return responseStream;
    } catch (error) {
        console.error("Error sending follow-up message:", error);
        throw new Error("Failed to send follow-up message to Gemini API.");
    }
};
