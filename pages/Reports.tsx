import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AttendanceStatus } from '../types';
import { generateAttendanceReportSummary } from '../services/geminiService';

const Reports: React.FC = () => {
    const { students, classes, attendance, getStudentById, getClassById } = useData();
    const [selectedClass, setSelectedClass] = useState<string>('all');
    
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    const [startDate, setStartDate] = useState(firstDayOfMonth);
    const [endDate, setEndDate] = useState(today.toISOString().split('T')[0]);
    const [selectedStatus, setSelectedStatus] = useState<string>('all');

    const [geminiSummary, setGeminiSummary] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    
    useEffect(() => {
        if (classes.length > 0 && !selectedClass) {
            setSelectedClass('all');
        }
    }, [classes, selectedClass]);

    const filteredAttendance = useMemo(() => {
        return attendance.filter(record => {
            const recordDate = new Date(record.date);
            const start = new Date(startDate);
            const end = new Date(endDate);
            
            // Adjust for timezone differences by comparing date parts only
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);

            const classMatch = selectedClass === 'all' || record.class_id === selectedClass;
            const statusMatch = selectedStatus === 'all' || record.status === selectedStatus;

            return recordDate >= start && recordDate <= end && classMatch && statusMatch;
        });
    }, [attendance, selectedClass, startDate, endDate, selectedStatus]);

    const reportData = useMemo(() => {
        const statusCounts: Record<AttendanceStatus, number> = {
            [AttendanceStatus.Hadir]: 0,
            [AttendanceStatus.Izin]: 0,
            [AttendanceStatus.Sakit]: 0,
            [AttendanceStatus.Alpa]: 0,
        };
        filteredAttendance.forEach(record => {
            statusCounts[record.status]++;
        });
        return Object.entries(statusCounts).map(([name, value]) => ({ name: name as AttendanceStatus, value }));
    }, [filteredAttendance]);

    const COLORS = {
        [AttendanceStatus.Hadir]: '#22c55e',
        [AttendanceStatus.Sakit]: '#facc15',
        [AttendanceStatus.Izin]: '#3b82f6',
        [AttendanceStatus.Alpa]: '#ef4444',
    };
    
    const STATUS_STYLES: { [key in AttendanceStatus]: string } = {
        [AttendanceStatus.Hadir]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        [AttendanceStatus.Sakit]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        [AttendanceStatus.Izin]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
        [AttendanceStatus.Alpa]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    };

    const handleGenerateSummary = async () => {
        setIsLoading(true);
        setGeminiSummary('');
        const className = selectedClass === 'all' ? 'Semua Kelas' : classes.find(c => c.id === selectedClass)?.name || 'Kelas';
        const dateRange = `${new Date(startDate).toLocaleDateString('id-ID')} - ${new Date(endDate).toLocaleDateString('id-ID')}`;
        const dataForGemini = reportData.map(d => ({ status: d.name, count: d.value }));
        const summary = await generateAttendanceReportSummary(className, dataForGemini, dateRange);
        setGeminiSummary(summary);
        setIsLoading(false);
    };

    const exportToCSV = () => {
        if (filteredAttendance.length === 0) {
            alert("Tidak ada data untuk diekspor.");
            return;
        }

        const headers = ['NIS', 'Nama Santri', 'Kelas', 'Tanggal', 'Status'];
        const csvRows = [headers.join(',')];

        const sortedData = [...filteredAttendance].sort((a, b) => {
            const dateA = new Date(a.date).getTime();
            const dateB = new Date(b.date).getTime();
            if (dateA !== dateB) return dateA - dateB;
            return (getStudentById(a.student_id)?.name || '').localeCompare(getStudentById(b.student_id)?.name || '');
        });

        for (const record of sortedData) {
            const student = getStudentById(record.student_id);
            const studentClass = getClassById(record.class_id);
            if (student && studentClass) {
                const row = [
                    student.nis,
                    `"${student.name.replace(/"/g, '""')}"`,
                    `"${studentClass.name.replace(/"/g, '""')}"`,
                    record.date,
                    record.status
                ];
                csvRows.push(row.join(','));
            }
        }
        
        const csvString = csvRows.join('\n');
        const blob = new Blob([`\uFEFF${csvString}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `laporan_absensi_${startDate}_${endDate}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Laporan Absensi</h1>

            <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                     <div className="lg:col-span-1">
                        <label htmlFor="class-select" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Kelas</label>
                        <select id="class-select" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="all">Semua Kelas</option>
                            {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                        </select>
                    </div>
                     <div className="lg:col-span-1">
                        <label htmlFor="start-date" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Tanggal Mulai</label>
                        <input type="date" id="start-date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                     <div className="lg:col-span-1">
                        <label htmlFor="end-date" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Tanggal Selesai</label>
                        <input type="date" id="end-date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div className="lg:col-span-1">
                        <label htmlFor="status-select" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Status</label>
                        <select id="status-select" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="all">Semua Status</option>
                            {Object.values(AttendanceStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button onClick={exportToCSV} className="w-full text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-green-600 dark:hover:bg-green-700 focus:outline-none dark:focus:ring-green-800 flex items-center justify-center gap-2">
                            <svg className="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 16 18"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 1v11m0 0 4-4m-4 4L4 8m11 4v3a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-3" /></svg>
                            Export
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                    <div className="h-80">
                         <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                {/* Fix: Explicitly cast 'percent' to a number to prevent a TypeScript error during arithmetic operations. */}
                                <Pie data={reportData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} fill="#8884d8" label={({ name, percent }) => `${name} ${((Number(percent ?? 0)) * 100).toFixed(0)}%`}>
                                    {reportData.map((entry) => <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name]} />)}
                                </Pie>
                                <Tooltip formatter={(value, name) => [`${value} kali`, name]} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div>
                        <button onClick={handleGenerateSummary} disabled={isLoading} className="mb-4 w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 disabled:bg-primary-400 disabled:cursor-not-allowed">
                            {isLoading ? 'Membuat Ringkasan...' : 'Buat Ringkasan Laporan Otomatis (AI)'}
                        </button>
                        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg dark:bg-gray-700 dark:border-gray-600 min-h-[150px]">
                            <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-white">Ringkasan AI</h3>
                            {isLoading && <p className="text-gray-500 dark:text-gray-400 animate-pulse">Menganalisis data...</p>}
                            {geminiSummary && <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{geminiSummary}</p>}
                             {!isLoading && !geminiSummary && <p className="text-gray-500 dark:text-gray-400">Klik tombol di atas untuk membuat ringkasan dengan Gemini AI.</p>}
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="mt-8">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Detail Laporan ({filteredAttendance.length} data)</h2>
                 <div className="relative overflow-x-auto shadow-md sm:rounded-lg max-h-96">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 sticky top-0">
                            <tr>
                                <th scope="col" className="px-6 py-3">Tanggal</th>
                                <th scope="col" className="px-6 py-3">Nama Santri</th>
                                <th scope="col" className="px-6 py-3">NIS</th>
                                <th scope="col" className="px-6 py-3">Kelas</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAttendance.length > 0 ? (
                                filteredAttendance.map(record => {
                                    const student = getStudentById(record.student_id);
                                    const sclass = getClassById(record.class_id);
                                    return (
                                        <tr key={record.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                            <td className="px-6 py-4">{new Date(record.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                            <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{student?.name || 'N/A'}</th>
                                            <td className="px-6 py-4">{student?.nis || 'N/A'}</td>
                                            <td className="px-6 py-4">{sclass?.name || 'N/A'}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_STYLES[record.status]}`}>
                                                    {record.status}
                                                </span>
                                            </td>
                                        </tr>
                                    )
                                })
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                                        Tidak ada data yang cocok dengan filter yang dipilih.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

export default Reports;