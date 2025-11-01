import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { Student, Class, AttendanceRecord, ScheduleItem, AttendanceStatus } from '../types';
import { createSupabaseClient } from '../services/supabaseClient';
import { SupabaseClient } from '@supabase/supabase-js';

interface DataContextType {
    students: Student[];
    classes: Class[];
    attendance: AttendanceRecord[];
    schedule: ScheduleItem[];
    addStudent: (student: Omit<Student, 'id' | 'created_at'>) => Promise<void>;
    updateStudent: (student: Student) => Promise<void>;
    deleteStudent: (studentId: string) => Promise<void>;
    addClass: (cls: Omit<Class, 'id' | 'created_at'>) => Promise<void>;
    updateClass: (cls: Class) => Promise<void>;
    deleteClass: (classId: string) => Promise<void>;
    addBulkAttendance: (records: Omit<AttendanceRecord, 'id' | 'created_at'>[]) => Promise<void>;
    getStudentById: (id: string) => Student | undefined;
    getClassById: (id: string) => Class | undefined;
    addScheduleItem: (item: Omit<ScheduleItem, 'id' | 'created_at'>) => Promise<void>;
    updateScheduleItem: (item: ScheduleItem) => Promise<void>;
    deleteScheduleItem: (itemId: string) => Promise<void>;
    isConfigured: boolean;
    isLoading: boolean;
    supabaseClient: SupabaseClient | null;
    initializeClient: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [students, setStudents] = useState<Student[]>([]);
    const [classes, setClasses] = useState<Class[]>([]);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    
    const [supabaseClient, setSupabaseClient] = useState<SupabaseClient | null>(null);
    const [isConfigured, setIsConfigured] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async (client: SupabaseClient) => {
        setIsLoading(true);
        try {
            const [
                { data: studentsData, error: studentsError },
                { data: classesData, error: classesError },
                { data: attendanceData, error: attendanceError },
                { data: scheduleData, error: scheduleError },
            ] = await Promise.all([
                client.from('students').select('*'),
                client.from('classes').select('*'),
                client.from('attendance_records').select('*'),
                client.from('schedule').select('*'),
            ]);

            if (studentsError) throw studentsError;
            if (classesError) throw classesError;
            if (attendanceError) throw attendanceError;
            if (scheduleError) throw scheduleError;
            
            setStudents(studentsData || []);
            setClasses(classesData || []);
            setAttendance(attendanceData || []);
            setSchedule(scheduleData || []);
        } catch (error) {
            console.error("Error fetching data:", error);
            alert("Gagal mengambil data dari Supabase. Periksa koneksi dan konfigurasi Anda.");
        } finally {
            setIsLoading(false);
        }
    }, []);
    
    const initializeClient = useCallback(() => {
        const client = createSupabaseClient();
        if (client) {
            setSupabaseClient(client);
            setIsConfigured(true);
            fetchData(client);
        } else {
            setIsConfigured(false);
            setIsLoading(false);
        }
    }, [fetchData]);

    useEffect(() => {
        initializeClient();
    }, [initializeClient]);

    const performOperation = async (operation: (client: SupabaseClient) => Promise<any>) => {
        if (!supabaseClient) {
            alert("Supabase client is not configured.");
            return;
        }
        try {
            const { error } = await operation(supabaseClient);
            if (error) throw error;
            await fetchData(supabaseClient); // Refresh data after any change
        } catch (error) {
            console.error("Supabase operation failed:", error);
            alert(`Terjadi kesalahan: ${(error as any).message}`);
        }
    };

    const addStudent = (student: Omit<Student, 'id' | 'created_at'>) => performOperation(async (client) => client.from('students').insert(student));
    const updateStudent = (student: Student) => performOperation(async (client) => client.from('students').update({ name: student.name, nis: student.nis, class_id: student.class_id }).eq('id', student.id));
    const deleteStudent = (studentId: string) => performOperation(async (client) => client.from('students').delete().eq('id', studentId));

    const addClass = (cls: Omit<Class, 'id' | 'created_at'>) => performOperation(async (client) => client.from('classes').insert(cls));
    const updateClass = (cls: Class) => performOperation(async (client) => client.from('classes').update({ name: cls.name, homeroom_teacher: cls.homeroom_teacher }).eq('id', cls.id));
    const deleteClass = (classId: string) => performOperation(async (client) => client.from('classes').delete().eq('id', classId));

    const addBulkAttendance = (records: Omit<AttendanceRecord, 'id' | 'created_at'>[]) => performOperation(async (client) => client.from('attendance_records').upsert(records, { onConflict: 'student_id, date' }));

    const addScheduleItem = (item: Omit<ScheduleItem, 'id' | 'created_at'>) => performOperation(async (client) => client.from('schedule').insert(item));
    const updateScheduleItem = (item: ScheduleItem) => performOperation(async (client) => client.from('schedule').update({ ...item }).eq('id', item.id));
    const deleteScheduleItem = (itemId: string) => performOperation(async (client) => client.from('schedule').delete().eq('id', itemId));

    const getStudentById = (id: string) => students.find(s => s.id === id);
    const getClassById = (id: string) => classes.find(c => c.id === id);

    return (
        <DataContext.Provider value={{ 
            students, classes, attendance, schedule, 
            addStudent, updateStudent, deleteStudent, 
            addClass, updateClass, deleteClass, 
            addBulkAttendance,
            getStudentById, getClassById, 
            addScheduleItem, updateScheduleItem, deleteScheduleItem,
            isConfigured, isLoading, supabaseClient, initializeClient
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};