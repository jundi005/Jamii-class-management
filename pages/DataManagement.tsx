import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Student, Class } from '../types';

// Modal for Adding/Editing Student
const StudentModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    onSubmit: (student: Omit<Student, 'id' | 'created_at'> | Student) => void;
    student: Student | null;
    classes: Class[];
}> = ({ isOpen, onClose, onSubmit, student, classes }) => {
    const [formData, setFormData] = useState({ name: '', nis: '', class_id: '' });

    useEffect(() => {
        if (student) {
            setFormData({ name: student.name, nis: student.nis, class_id: student.class_id });
        } else {
            setFormData({ name: '', nis: '', class_id: classes[0]?.id || '' });
        }
    }, [student, isOpen, classes]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.class_id) {
            alert('Please select a class.');
            return;
        }
        if (student) {
            onSubmit({ ...student, ...formData });
        } else {
            onSubmit(formData);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md dark:bg-gray-800">
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">{student ? 'Edit Santri' : 'Tambah Santri'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Nama Lengkap</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} className="form-input" required />
                        </div>
                        <div>
                            <label htmlFor="nis" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Nomor Induk Santri (NIS)</label>
                            <input type="text" name="nis" value={formData.nis} onChange={handleChange} className="form-input" required />
                        </div>
                        <div>
                            <label htmlFor="class_id" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Kelas</label>
                            <select name="class_id" value={formData.class_id} onChange={handleChange} className="form-input" required>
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

// Modal for Adding/Editing Class
const ClassModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    onSubmit: (cls: Omit<Class, 'id' | 'created_at'> | Class) => void;
    cls: Class | null;
}> = ({ isOpen, onClose, onSubmit, cls }) => {
    const [formData, setFormData] = useState({ name: '', homeroom_teacher: '' });

    useEffect(() => {
        if (cls) {
            setFormData({ name: cls.name, homeroom_teacher: cls.homeroom_teacher });
        } else {
            setFormData({ name: '', homeroom_teacher: '' });
        }
    }, [cls, isOpen]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (cls) {
            onSubmit({ ...cls, ...formData });
        } else {
            onSubmit(formData);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md dark:bg-gray-800">
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">{cls ? 'Edit Kelas' : 'Tambah Kelas'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Nama Kelas</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} className="form-input" required />
                        </div>
                        <div>
                            <label htmlFor="homeroom_teacher" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Wali Kelas</label>
                            <input type="text" name="homeroom_teacher" value={formData.homeroom_teacher} onChange={handleChange} className="form-input" required />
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


// Deletion Confirmation Modal
const DeleteModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    itemName: string;
}> = ({ isOpen, onClose, onConfirm, itemName }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm dark:bg-gray-800">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Konfirmasi Penghapusan</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Anda yakin ingin menghapus <span className="font-semibold">{itemName}</span>? Tindakan ini tidak dapat dibatalkan.</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Batal</button>
                    <button onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700">Hapus</button>
                </div>
            </div>
        </div>
    );
};


// Table Components
const StudentTable: React.FC<{ students: Student[], classes: Class[], onEdit: (student: Student) => void, onDelete: (student: Student) => void }> = ({ students, classes, onEdit, onDelete }) => (
    <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                    <th scope="col" className="px-6 py-3">Nama Santri</th>
                    <th scope="col" className="px-6 py-3">NIS</th>
                    <th scope="col" className="px-6 py-3">Kelas</th>
                    <th scope="col" className="px-6 py-3">Aksi</th>
                </tr>
            </thead>
            <tbody>
                {students.map(student => (
                    <tr key={student.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                        <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{student.name}</td>
                        <td className="px-6 py-4">{student.nis}</td>
                        <td className="px-6 py-4">{classes.find(c => c.id === student.class_id)?.name || 'N/A'}</td>
                        <td className="px-6 py-4 flex gap-2">
                            <button onClick={() => onEdit(student)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                            <button onClick={() => onDelete(student)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Hapus</button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const ClassTable: React.FC<{ classes: Class[], students: Student[], onEdit: (cls: Class) => void, onDelete: (cls: Class) => void }> = ({ classes, students, onEdit, onDelete }) => (
     <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                    <th scope="col" className="px-6 py-3">Nama Kelas</th>
                    <th scope="col" className="px-6 py-3">Wali Kelas</th>
                    <th scope="col" className="px-6 py-3">Jumlah Santri</th>
                    <th scope="col" className="px-6 py-3">Aksi</th>
                </tr>
            </thead>
            <tbody>
                {classes.map(cls => (
                    <tr key={cls.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                        <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{cls.name}</td>
                        <td className="px-6 py-4">{cls.homeroom_teacher}</td>
                        <td className="px-6 py-4">{students.filter(s => s.class_id === cls.id).length}</td>
                        <td className="px-6 py-4 flex gap-2">
                            <button onClick={() => onEdit(cls)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                            <button onClick={() => onDelete(cls)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Hapus</button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);


const DataManagement: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'students' | 'classes'>('students');
    const { students, classes, addStudent, updateStudent, deleteStudent, addClass, updateClass, deleteClass } = useData();

    const [isStudentModalOpen, setStudentModalOpen] = useState(false);
    const [isClassModalOpen, setClassModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);
    const [editingClass, setEditingClass] = useState<Class | null>(null);
    const [deletingItem, setDeletingItem] = useState<{ type: 'student' | 'class', item: Student | Class } | null>(null);

    const handleOpenStudentModal = (student: Student | null = null) => {
        setEditingStudent(student);
        setStudentModalOpen(true);
    };

     const handleStudentSubmit = (data: Omit<Student, 'id' | 'created_at'> | Student) => {
        if ('id' in data) {
            updateStudent(data);
        } else {
            addStudent(data);
        }
        setStudentModalOpen(false);
        setEditingStudent(null);
    };

    const handleOpenClassModal = (cls: Class | null = null) => {
        setEditingClass(cls);
        setClassModalOpen(true);
    };

    const handleClassSubmit = (data: Omit<Class, 'id' | 'created_at'> | Class) => {
        if ('id' in data) {
            updateClass(data);
        } else {
            addClass(data);
        }
        setClassModalOpen(false);
        setEditingClass(null);
    };


    const handleOpenDeleteModal = (item: Student | Class, type: 'student' | 'class') => {
        setDeletingItem({ item, type });
        setDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (!deletingItem) return;
        if (deletingItem.type === 'student') {
            deleteStudent(deletingItem.item.id);
        } else {
            if (students.some(s => s.class_id === deletingItem.item.id)) {
                alert("Tidak dapat menghapus kelas yang masih memiliki santri.");
            } else {
                deleteClass(deletingItem.item.id);
            }
        }
        setDeleteModalOpen(false);
        setDeletingItem(null);
    };
    
    return (
        <div className="space-y-6">
            <StudentModal isOpen={isStudentModalOpen} onClose={() => setStudentModalOpen(false)} onSubmit={handleStudentSubmit} student={editingStudent} classes={classes} />
            <ClassModal isOpen={isClassModalOpen} onClose={() => setClassModalOpen(false)} onSubmit={handleClassSubmit} cls={editingClass} />
            <DeleteModal isOpen={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={confirmDelete} itemName={deletingItem?.item.name || ''} />
            
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manajemen Data</h1>

            <div className="mb-4 border-b border-gray-200 dark:border-gray-700">
                <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" role="tablist">
                    <li className="me-2" role="presentation">
                        <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'students' ? 'border-primary-600 text-primary-600 dark:text-primary-500 dark:border-primary-500' : 'border-transparent hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300 dark:border-transparent'}`} onClick={() => setActiveTab('students')}>
                            Data Santri
                        </button>
                    </li>
                    <li className="me-2" role="presentation">
                         <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'classes' ? 'border-primary-600 text-primary-600 dark:text-primary-500 dark:border-primary-500' : 'border-transparent hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300 dark:border-transparent'}`} onClick={() => setActiveTab('classes')}>
                            Data Kelas
                        </button>
                    </li>
                </ul>
            </div>

            <div className="flex justify-end mb-4">
                <button onClick={() => activeTab === 'students' ? handleOpenStudentModal() : handleOpenClassModal()} className="text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                    Tambah {activeTab === 'students' ? 'Santri' : 'Kelas'}
                </button>
            </div>

            <div>
                {activeTab === 'students' && <StudentTable students={students} classes={classes} onEdit={handleOpenStudentModal} onDelete={(s) => handleOpenDeleteModal(s, 'student')} />}
                {activeTab === 'classes' && <ClassTable classes={classes} students={students} onEdit={handleOpenClassModal} onDelete={(c) => handleOpenDeleteModal(c, 'class')} />}
            </div>
        </div>
    );
};

export default DataManagement;