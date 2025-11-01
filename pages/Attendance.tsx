import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { AttendanceStatus, ScheduleItem } from '../types';

const Attendance: React.FC = () => {
    const { classes, students, schedule, attendance, addBulkAttendance } = useData();
    const [selectedClass, setSelectedClass] = useState<string>('');
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [selectedScheduleId, setSelectedScheduleId] = useState<string>('');
    const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceStatus>>({});
    const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

     useEffect(() => {
        if (classes.length > 0 && !selectedClass) {
            setSelectedClass(classes[0].id);
        }
    }, [classes, selectedClass]);

    const studentsInClass = useMemo(() => {
        return students.filter(s => s.class_id === selectedClass);
    }, [students, selectedClass]);
    
    const dayOfWeekMap: Record<number, ScheduleItem['day']> = { 0: 'Minggu', 1: 'Senin', 2: 'Selasa', 3: 'Rabu', 4: 'Kamis', 5: 'Jumat', 6: 'Sabtu' };

    const dailySchedule = useMemo(() => {
        if (!selectedClass || !selectedDate) return [];
        // Safely create date object in local timezone
        const [year, month, day] = selectedDate.split('-').map(Number);
        const dateObj = new Date(year, month - 1, day);
        const dayOfWeek = dayOfWeekMap[dateObj.getDay()];
        
        return schedule.filter(item => item.class_id === selectedClass && item.day === dayOfWeek)
                       .sort((a, b) => a.time.localeCompare(b.time));
    }, [schedule, selectedClass, selectedDate]);

    useEffect(() => {
        setSelectedScheduleId('');
    }, [selectedClass, selectedDate]);

    useEffect(() => {
        const initialData: Record<string, AttendanceStatus> = {};
        const existingRecords = attendance.filter(a => a.class_id === selectedClass && a.date === selectedDate);

        studentsInClass.forEach(student => {
            const existing = existingRecords.find(r => r.student_id === student.id);
            initialData[student.id] = existing ? existing.status : AttendanceStatus.Hadir;
        });
        setAttendanceData(initialData);
    }, [selectedClass, selectedDate, studentsInClass, attendance]);

    const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
        setAttendanceData(prev => ({ ...prev, [studentId]: status }));
    };

    const handleSaveAttendance = async () => {
        if (!selectedScheduleId) {
             setNotification({ message: 'Silakan pilih jadwal pelajaran terlebih dahulu.', type: 'error' });
            setTimeout(() => setNotification(null), 3000);
            return;
        }

        const recordsToSave = Object.entries(attendanceData).map(([studentId, status]) => ({
            student_id: studentId,
            status,
            class_id: selectedClass,
            date: selectedDate,
        }));
        
        if (recordsToSave.length === 0) {
            setNotification({ message: 'Tidak ada data absensi untuk disimpan.', type: 'error' });
            setTimeout(() => setNotification(null), 3000);
            return;
        }

        await addBulkAttendance(recordsToSave);
        setNotification({ message: 'Absensi berhasil disimpan!', type: 'success' });
        setTimeout(() => setNotification(null), 3000);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Input Absensi Santri</h1>

            {notification && (
                <div className={`p-4 rounded-lg ${notification.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`} role="alert">
                    {notification.message}
                </div>
            )}
            
            <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700">
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div>
                        <label htmlFor="class-select" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Pilih Kelas</label>
                        <select
                            id="class-select"
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                        >
                            {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="date-select" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Pilih Tanggal</label>
                        <input
                            type="date"
                            id="date-select"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                        />
                    </div>
                     <div>
                        <label htmlFor="schedule-select" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Jadwal Pelajaran</label>
                        <select
                            id="schedule-select"
                            value={selectedScheduleId}
                            onChange={(e) => setSelectedScheduleId(e.target.value)}
                            disabled={dailySchedule.length === 0}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 disabled:cursor-not-allowed disabled:bg-gray-200 dark:disabled:bg-gray-600"
                        >
                            <option value="">-- Pilih Jam Pelajaran --</option>
                            {dailySchedule.map(item => (
                                <option key={item.id} value={item.id}>{item.time} - {item.subject}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {selectedScheduleId ? (
                    <>
                        <div className="relative overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Nama Santri</th>
                                        <th scope="col" className="px-6 py-3 w-1/3">Status Kehadiran</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {studentsInClass.map(student => (
                                        <tr key={student.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                            <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                                {student.name}
                                            </th>
                                            <td className="px-6 py-4">
                                                <select
                                                    value={attendanceData[student.id] || AttendanceStatus.Hadir}
                                                    onChange={(e) => handleStatusChange(student.id, e.target.value as AttendanceStatus)}
                                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                >
                                                    {Object.values(AttendanceStatus).map(status => (
                                                        <option key={status} value={status}>{status}</option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {studentsInClass.length === 0 && (
                            <p className="text-center py-4 text-gray-500 dark:text-gray-400">Tidak ada santri di kelas ini.</p>
                        )}
                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={handleSaveAttendance}
                                className="text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                            >
                                Simpan Absensi
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                        {dailySchedule.length > 0
                            ? 'Pilih jadwal pelajaran untuk memulai absensi.'
                            : 'Tidak ada jadwal pelajaran untuk kelas dan tanggal yang dipilih.'
                        }
                    </div>
                )}
            </div>
        </div>
    );
};

export default Attendance;