
export enum EducationLevel {
    MAM_NON = "Mầm non",
    TIEU_HOC = "Tiểu học",
    THCS = "Trung học cơ sở",
    THPT = "Trung học phổ thông",
    GV_CHU_NHIEM = "Giáo viên chủ nhiệm giỏi",
    NHAN_VIEN_THU_VIEN = "Nhân viên Thư viện",
    CAN_BO_QUAN_LY = "Cán bộ quản lý",
}

export interface SKKNState {
    level: EducationLevel;
    grade: string;
    subject: string;
}

export interface SKKNGenerateParams extends SKKNState {
    title: string;
    template: string;
}
