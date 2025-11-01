import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { createSupabaseClient } from '../services/supabaseClient';

const Settings: React.FC = () => {
    const { initializeClient } = useData();
    const [supabaseUrl, setSupabaseUrl] = useState('');
    const [supabaseAnonKey, setSupabaseAnonKey] = useState('');
    const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [isTesting, setIsTesting] = useState(false);

    useEffect(() => {
        setSupabaseUrl(localStorage.getItem('supabaseUrl') || '');
        setSupabaseAnonKey(localStorage.getItem('supabaseAnonKey') || '');
    }, []);

    const handleSave = () => {
        localStorage.setItem('supabaseUrl', supabaseUrl);
        localStorage.setItem('supabaseAnonKey', supabaseAnonKey);
        setNotification({ message: 'Pengaturan berhasil disimpan!', type: 'success' });
        setTimeout(() => setNotification(null), 3000);
        initializeClient(); // Re-initialize client with new credentials
    };

    const handleTestConnection = async () => {
        setIsTesting(true);
        setNotification(null);
        try {
            const tempClient = createSupabaseClient(supabaseUrl, supabaseAnonKey);
            if (!tempClient) {
                throw new Error("URL atau Kunci tidak valid.");
            }
            const { error } = await tempClient.from('classes').select('*').limit(1);
            if (error) {
                throw error;
            }
            setNotification({ message: 'Koneksi ke Supabase berhasil!', type: 'success' });
        } catch (error: any) {
            setNotification({ message: `Koneksi gagal: ${error.message}`, type: 'error' });
        } finally {
            setIsTesting(false);
            setTimeout(() => setNotification(null), 5000);
        }
    };


    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Pengaturan</h1>
            
            {notification && (
                <div className={`p-4 rounded-lg ${notification.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`} role="alert">
                    {notification.message}
                </div>
            )}

            <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Konfigurasi Supabase</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Masukkan URL dan Kunci Anon (Public) dari proyek Supabase Anda. Anda bisa mendapatkannya dari Pengaturan Proyek &gt; API.
                </p>
                <div className="space-y-4 max-w-lg">
                     <div>
                        <label htmlFor="supabaseUrl" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Supabase URL</label>
                        <input
                            type="text"
                            id="supabaseUrl"
                            value={supabaseUrl}
                            onChange={(e) => setSupabaseUrl(e.target.value)}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            placeholder="https://<id-proyek>.supabase.co"
                        />
                    </div>
                    <div>
                        <label htmlFor="supabaseAnonKey" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Supabase Anon Key</label>
                        <input
                            type="password"
                            id="supabaseAnonKey"
                            value={supabaseAnonKey}
                            onChange={(e) => setSupabaseAnonKey(e.target.value)}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            placeholder="eyJ..."
                        />
                    </div>
                    <div className="flex items-center gap-4 pt-2">
                        <button
                            onClick={handleSave}
                            className="text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                        >
                            Simpan Pengaturan
                        </button>
                         <button
                            onClick={handleTestConnection}
                            disabled={isTesting}
                            className="text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:focus:ring-gray-700 disabled:opacity-50"
                        >
                            {isTesting ? 'Menguji...' : 'Tes Koneksi'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;