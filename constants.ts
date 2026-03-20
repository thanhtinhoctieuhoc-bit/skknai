
import { EducationLevel } from './types';

export const EDUCATION_DATA = {
    [EducationLevel.MAM_NON]: {
        grades: ['Lớp mầm (3-4 tuổi)', 'Lớp chồi (4-5 tuổi)', 'Lớp lá (5-6 tuổi)'],
        subjects: [
            'Phát triển thể chất',
            'Phát triển nhận thức',
            'Phát triển ngôn ngữ',
            'Phát triển tình cảm và kỹ năng xã hội',
            'Phát triển thẩm mỹ'
        ]
    },
    [EducationLevel.TIEU_HOC]: {
        grades: ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'],
        subjects: ['Toán', 'Tiếng Việt', 'Ngoại ngữ', 'Đạo đức', 'Tự nhiên và Xã hội', 'Lịch sử và Địa lý', 'Khoa học', 'Tin học', 'Công nghệ', 'Âm nhạc', 'Mỹ thuật', 'Giáo dục thể chất', 'Hoạt động trải nghiệm']
    },
    [EducationLevel.THCS]: {
        grades: ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'],
        subjects: ['Ngữ văn', 'Toán', 'Ngoại ngữ', 'Giáo dục công dân', 'Lịch sử và Địa lý', 'Khoa học tự nhiên', 'Công nghệ', 'Tin học', 'Giáo dục thể chất', 'Âm nhạc', 'Mỹ thuật', 'Hoạt động trải nghiệm, hướng nghiệp']
    },
    [EducationLevel.THPT]: {
        grades: ['Lớp 10', 'Lớp 11', 'Lớp 12'],
        subjects: ['Ngữ văn', 'Toán', 'Ngoại ngữ', 'Giáo dục thể chất', 'Giáo dục Quốc phòng và An ninh', 'Hoạt động trải nghiệm, hướng nghiệp', 'Lịch sử', 'Địa lý', 'Giáo dục kinh tế và pháp luật', 'Vật lí', 'Hóa học', 'Sinh học', 'Công nghệ', 'Tin học', 'Âm nhạc', 'Mỹ thuật']
    },
    [EducationLevel.GV_CHU_NHIEM]: {
        grades: ['Cấp Tiểu học', 'Cấp THCS', 'Cấp THPT'],
        subjects: [
            'Công tác tổ chức và quản lý lớp',
            'Xây dựng tập thể lớp đoàn kết, tự quản',
            'Giáo dục đạo đức, lối sống, kỹ năng sống',
            'Phối hợp với Cha mẹ học sinh',
            'Hoạt động trải nghiệm và giáo dục ngoài giờ',
            'Tư vấn tâm lý học đường',
            'Giáo dục học sinh cá biệt'
        ]
    },
    [EducationLevel.NHAN_VIEN_THU_VIEN]: {
        grades: ['Thư viện Mầm non', 'Thư viện Tiểu học', 'Thư viện THCS', 'Thư viện THPT', 'Thư viện Tiên tiến/Xuất sắc'],
        subjects: [
            'Công tác phát triển văn hóa đọc',
            'Tổ chức tiết đọc thư viện hiệu quả',
            'Ứng dụng CNTT và chuyển đổi số thư viện',
            'Sáng kiến trong xử lý nghiệp vụ và kho sách',
            'Thu hút bạn đọc đến thư viện',
            'Xây dựng thư viện xanh/thân thiện',
            'Tuyên truyền giới thiệu sách',
            'Phối hợp thư viện với hoạt động dạy học'
        ]
    },
    [EducationLevel.CAN_BO_QUAN_LY]: {
        grades: ['Mầm non', 'Tiểu học', 'THCS', 'THPT', 'GDTX'],
        subjects: [
            'Quản trị nhà trường và đổi mới lãnh đạo',
            'Quản lý hoạt động chuyên môn',
            'Phát triển đội ngũ giáo viên',
            'Chuyển đổi số trong quản lý giáo dục',
            'Xây dựng văn hóa nhà trường/Trường học hạnh phúc',
            'Quản lý cơ sở vật chất và tài chính',
            'Xã hội hóa giáo dục',
            'Công tác thi đua khen thưởng'
        ]
    }
};
