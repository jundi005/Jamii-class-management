export enum AttendanceStatus {
    Hadir = 'Hadir',
    Izin = 'Izin',
    Sakit = 'Sakit',
    Alpa = 'Alpa',
}

export interface Student {
    id: string;
    name: string;
    nis: string; // Nomor Induk Santri
    class_id: string;
    created_at?: string;
}

export interface Class {
    id: string;
    name: string;
    homeroom_teacher: string;
    created_at?: string;
}

export interface AttendanceRecord {
    id: string;
    student_id: string;
    date: string; // YYYY-MM-DD
    status: AttendanceStatus;
    class_id: string;
    created_at?: string;
}

export interface ScheduleItem {
    id: string;
    day: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu' | 'Minggu';
    time: string; // e.g., "07:00 - 08:30"
    subject: string;
    teacher: string;
    class_id: string;
    created_at?: string;
}