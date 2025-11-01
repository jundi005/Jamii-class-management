import React, { useMemo } from 'react';
import Card from '../components/Card';
import { useData } from '../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AttendanceStatus } from '../types';

const Dashboard: React.FC = () => {
    const { students, classes, attendance, schedule, getClassById } = useData();

    const today = new Date().toISOString().split('T')[0];
    const todaysAttendance = attendance.filter(a => a.date === today);
    const presentToday = todaysAttendance.filter(a => a.status === AttendanceStatus.Hadir).length;
    const totalStudentsToday = new Set(todaysAttendance.map(a => a.student_id)).size;
    const attendanceRate = totalStudentsToday > 0 ? ((presentToday / totalStudentsToday) * 100).toFixed(0) + '%' : 'N/A';
    
    const dayOfWeek = new Date().toLocaleString('id-ID', { weekday: 'long' }) as 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu' | 'Minggu';
    const upcomingClasses = schedule.filter(s => s.day === dayOfWeek).slice(0, 5);

    const weeklyAttendanceData = useMemo(() => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        return last7Days.map(date => {
            const records = attendance.filter(a => a.date === date);
            const hadir = records.filter(r => r.status === AttendanceStatus.Hadir).length;
            const alpa = records.filter(r => r.status === AttendanceStatus.Alpa).length;
            const sakit = records.filter(r => r.status === AttendanceStatus.Sakit).length;
            const izin = records.filter(r => r.status === AttendanceStatus.Izin).length;
            return {
                name: new Date(date).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
                Hadir: hadir,
                Alpa: alpa,
                Sakit: sakit,
                Izin: izin,
            };
        });
    }, [attendance]);


    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <Card title="Total Santri" value={students.length} icon={<svg className="w-6 h-6 text-primary-600 dark:text-primary-300" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 18"><path d="M14 2a3.963 3.963 0 0 0-1.4.267 6.439 6.439 0 0 1-1.331 6.638A4 4 0 1 0 14 2Zm1 9h-1.264A6.957 6.957 0 0 1 15 15v2a2.97 2.97 0 0 1-.184 1H19a1 1 0 0 0 1-1v-1a5.006 5.006 0 0 0-5-5ZM6.5 9a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM8 10H5a5.006 5.006 0 0 0-5 5v2a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-2a5.006 5.006 0 0 0-5-5Z" /></svg>} />
                <Card title="Total Kelas" value={classes.length} icon={<svg className="w-6 h-6 text-green-600 dark:text-green-300" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a2 2 0 0 0-2 2v2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2V4a2 2 0 0 0-2-2Zm0 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" /></svg>} colorClass="bg-green-100 dark:bg-green-900"/>
                <Card title="Kehadiran Hari Ini" value={attendanceRate} icon={<svg className="w-6 h-6 text-yellow-600 dark:text-yellow-300" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"><path d="M10 0a10 10 0 1 0 10 10A10.011 10.011 0 0 0 10 0Zm3.982 13.982a1 1 0 0 1-1.414 0l-3.274-3.274A1.012 1.012 0 0 1 9 10V6a1 1 0 0 1 2 0v3.586l2.982 2.982a1 1 0 0 1 0 1.414Z" /></svg>} colorClass="bg-yellow-100 dark:bg-yellow-900"/>
                <Card title="Jadwal Hari Ini" value={upcomingClasses.length} icon={<svg className="w-6 h-6 text-indigo-600 dark:text-indigo-300" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"><path d="M20 4a2 2 0 0 0-2-2h-2V1a1 1 0 0 0-2 0v1h-3V1a1 1 0 0 0-2 0v1H6V1a1 1 0 0 0-2 0v1H2a2 2 0 0 0-2 2v2h20V4Z" /><path d="M0 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8H0v10Zm5-8h10a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2Z" /></svg>} colorClass="bg-indigo-100 dark:bg-indigo-900"/>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 p-6 bg-white border border-gray-200 rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Tren Absensi Mingguan</h2>
                    <div style={{ width: '100%', height: 300 }}>
                         <ResponsiveContainer>
                            <BarChart data={weeklyAttendanceData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="Hadir" stackId="a" fill="#22c55e" />
                                <Bar dataKey="Sakit" stackId="a" fill="#facc15" />
                                <Bar dataKey="Izin" stackId="a" fill="#3b82f6" />
                                <Bar dataKey="Alpa" stackId="a" fill="#ef4444" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700">
                     <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Jadwal Terdekat Hari Ini</h2>
                     {upcomingClasses.length > 0 ? (
                        <ul className="space-y-4">
                            {upcomingClasses.map(item => (
                                <li key={item.id} className="p-3 bg-gray-50 rounded-lg dark:bg-gray-700">
                                    <p className="font-semibold text-gray-800 dark:text-white">{item.subject}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.time} - {getClassById(item.class_id)?.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Oleh: {item.teacher}</p>
                                </li>
                            ))}
                        </ul>
                     ) : (
                        <p className="text-gray-500 dark:text-gray-400">Tidak ada jadwal pelajaran untuk hari ini.</p>
                     )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;