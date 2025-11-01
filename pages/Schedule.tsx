import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { ScheduleItem, Class } from '../types';

// Modal Component for Add/Edit Schedule
const ScheduleModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Omit<ScheduleItem, 'id' | 'created_at'> | ScheduleItem) => void;
    scheduleItem: ScheduleItem | null;
    classes: Class[];
}> = ({ isOpen, onClose, onSubmit, scheduleItem, classes }) => {
    const [formData, setFormData] = useState<Omit<ScheduleItem, 'id' | 'created_at'>>({
        day: 'Senin', time: '', subject: '', teacher: '', class_id: ''
    });

    useEffect(() => {
        if (scheduleItem) {
            const { id, created_at, ...editableData } = scheduleItem;
            setFormData(editableData);
        } else {
            setFormData({ day: 'Senin', time: '', subject: '', teacher: '', class_id: classes[0]?.id || '' });
        }
    }, [scheduleItem, isOpen, classes]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.class_id) {
            alert("Silakan pilih kelas.");
            return;
        }
        if (scheduleItem) {
            onSubmit({ ...scheduleItem, ...formData });
        } else {
            onSubmit(formData);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md dark:bg-gray-800">
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">{scheduleItem ? 'Edit Jadwal' : 'Tambah Jadwal'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="subject" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Mata Pelajaran</label>
                            <input type="text" name="subject" value={formData.subject} onChange={handleChange} className="form-input" required />
                        </div>
                        <div>
                            <label htmlFor="teacher" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Nama Guru</label>
                            <input type="text" name="teacher" value={formData.teacher} onChange={handleChange} className="form-input" required />
                        </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="day" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Hari</label>
                                <select name="day" value={formData.day} onChange={handleChange} className="form-input">
                                    {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="time" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Waktu (e.g., 07:00-08:30)</label>
                                <input type="text" name="time" value={formData.time} onChange={handleChange} className="form-input" required pattern="\d{2}:\d{2}\s*-\s*\d{2}:\d{2}" />
                            </div>
                        </div>
                        <div>
                            <label htmlFor="class_id" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Kelas</label>
                            <select name="class_id" value={formData.class_id} onChange={handleChange} className="form-input" required>
                                <option value="">Pilih Kelas</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="btn-secondary">Batal</button>
                        <button type="submit" className="btn-primary">Simpan</button>
                    </div>
                </form>
            </div>
            <style>{`
                .form-input {
                    display: block;
                    width: 100%;
                    padding: 0.5rem 0.75rem;
                    font-size: 0.875rem;
                    line-height: 1.25rem;
                    border-radius: 0.5rem;
                    border: 1px solid #D1D5DB; /* gray-300 */
                }
                .dark .form-input {
                    background-color: #374151; /* gray-700 */
                    border-color: #4B5563; /* gray-600 */
                    color: #F9FAFB; /* gray-50 */
                }
                .btn-primary {
                    background-color: #2563eb; color: white; padding: 0.5rem 1rem; border-radius: 0.5rem; font-weight: 500;
                }
                .btn-primary:hover { background-color: #1d4ed8; }
                .btn-secondary {
                    background-color: #E5E7EB; color: #1F2937; padding: 0.5rem 1rem; border-radius: 0.5rem; font-weight: 500;
                }
                .btn-secondary:hover { background-color: #D1D5DB; }
                .dark .btn-secondary { background-color: #4B5563; color: white; }
                .dark .btn-secondary:hover { background-color: #6B7280; }
            `}</style>
        </div>
    );
};

const DeleteConfirmationModal: React.FC<{
    isOpen: boolean,
    onClose: () => void,
    onConfirm: () => void,
    itemName: string
}> = ({ isOpen, onClose, onConfirm, itemName }) => {
    if (!isOpen) return null;
    return (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm dark:bg-gray-800">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Konfirmasi Penghapusan</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Anda yakin ingin menghapus jadwal <span className="font-semibold">{itemName}</span>? Tindakan ini tidak dapat dibatalkan.</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Batal</button>
                    <button onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">Hapus</button>
                </div>
            </div>
        </div>
    )
};


const Schedule: React.FC = () => {
    const { schedule, classes, addScheduleItem, updateScheduleItem, deleteScheduleItem } = useData();
    const [selectedClass, setSelectedClass] = useState<string>('all');
    
    const [isModalOpen, setModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<ScheduleItem | null>(null);
    const [deletingSchedule, setDeletingSchedule] = useState<ScheduleItem | null>(null);

    useEffect(() => {
        if (classes.length > 0 && selectedClass === 'all') {
            // No need to set a default if 'all' is an option
        } else if (classes.length > 0 && !classes.find(c => c.id === selectedClass)) {
            setSelectedClass(classes[0].id);
        }
    }, [classes, selectedClass]);
    

    const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

    const filteredSchedule = selectedClass === 'all' 
        ? schedule 
        : schedule.filter(item => item.class_id === selectedClass);

    const handleOpenModal = (item: ScheduleItem | null = null) => {
        setEditingSchedule(item);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingSchedule(null);
        setModalOpen(false);
    };
    
    const handleSubmit = (data: Omit<ScheduleItem, 'id' | 'created_at'> | ScheduleItem) => {
        if ('id' in data) {
            updateScheduleItem(data);
        } else {
            addScheduleItem(data);
        }
        handleCloseModal();
    };

    const handleOpenDeleteModal = (item: ScheduleItem) => {
        setDeletingSchedule(item);
        setDeleteModalOpen(true);
    };
    
    const handleConfirmDelete = () => {
        if (deletingSchedule) {
            deleteScheduleItem(deletingSchedule.id);
            setDeleteModalOpen(false);
            setDeletingSchedule(null);
        }
    };
    
    return (
        <div className="space-y-6">
             <ScheduleModal isOpen={isModalOpen} onClose={handleCloseModal} onSubmit={handleSubmit} scheduleItem={editingSchedule} classes={classes} />
             <DeleteConfirmationModal isOpen={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={handleConfirmDelete} itemName={deletingSchedule?.subject || ''} />

            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Jadwal Pelajaran</h1>
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <select
                        id="class-filter"
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                    >
                        <option value="all">Semua Kelas</option>
                        {classes.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                    </select>
                     <button onClick={() => handleOpenModal()} className="text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center whitespace-nowrap">
                        Tambah Jadwal
                    </button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {daysOfWeek.map(day => {
                    const daySchedule = filteredSchedule.filter(item => item.day === day).sort((a, b) => a.time.localeCompare(b.time));
                    return (
                        <div key={day} className="bg-white border border-gray-200 rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700">
                            <div className="p-4 bg-primary-500 text-white rounded-t-lg">
                                <h2 className="text-xl font-bold">{day}</h2>
                            </div>
                            <div className="p-4 space-y-3">
                                {daySchedule.length > 0 ? (
                                    daySchedule.map(item => (
                                        <div key={item.id} className="p-3 bg-gray-50 rounded-lg dark:bg-gray-700 group relative">
                                            <p className="font-semibold text-gray-800 dark:text-white">{item.subject}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">{item.time}</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Oleh: {item.teacher}</p>
                                            {selectedClass === 'all' && (
                                                <p className="text-xs text-primary-600 dark:text-primary-400 font-semibold mt-1">
                                                    {classes.find(c => c.id === item.class_id)?.name}
                                                </p>
                                            )}
                                            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleOpenModal(item)} className="p-1 rounded-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500">
                                                    <svg className="w-4 h-4 text-gray-600 dark:text-gray-200" fill="currentColor" viewBox="0 0 20 20"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z"></path><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd"></path></svg>
                                                </button>
                                                <button onClick={() => handleOpenDeleteModal(item)} className="p-1 rounded-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500">
                                                    <svg className="w-4 h-4 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"></path></svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-500 dark:text-gray-400">Tidak ada jadwal.</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Schedule;