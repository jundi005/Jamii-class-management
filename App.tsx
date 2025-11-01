import React, { useState, useCallback, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Attendance from './pages/Attendance';
import Schedule from './pages/Schedule';
import DataManagement from './pages/DataManagement';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { DataProvider, useData } from './context/DataContext';

type Page = 'dashboard' | 'attendance' | 'schedule' | 'data' | 'reports' | 'settings';

const PageRenderer: React.FC<{ currentPage: Page }> = ({ currentPage }) => {
    switch (currentPage) {
        case 'dashboard': return <Dashboard />;
        case 'attendance': return <Attendance />;
        case 'schedule': return <Schedule />;
        case 'data': return <DataManagement />;
        case 'reports': return <Reports />;
        case 'settings': return <Settings />;
        default: return <Dashboard />;
    }
};

const MainContent: React.FC<{ currentPage: Page; navigate: (page: Page) => void }> = ({ currentPage, navigate }) => {
    const { isConfigured, isLoading } = useData();

    if (!isConfigured && currentPage !== 'settings') {
        return (
            <div className="text-center p-8 bg-yellow-50 dark:bg-gray-800 rounded-lg shadow">
                <h2 className="text-2xl font-bold text-yellow-800 dark:text-yellow-300 mb-4">Konfigurasi Diperlukan</h2>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                    Aplikasi belum terhubung ke database. Silakan masukkan kredensial Supabase Anda di halaman Pengaturan.
                </p>
                <button
                    onClick={() => navigate('settings')}
                    className="text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                >
                    Buka Pengaturan
                </button>
            </div>
        );
    }
    
    if (isLoading) {
         return (
            <div className="flex justify-center items-center h-64">
                <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-xl text-gray-700 dark:text-gray-300">Memuat data...</span>
            </div>
        );
    }

    return <PageRenderer currentPage={currentPage} />;
};


const App: React.FC = () => {
    const [currentPage, setCurrentPage] = useState<Page>('dashboard');
    const [isSidebarVisible, setSidebarVisible] = useState(true);
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            return 'dark';
        }
        return 'light';
    });

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [theme]);

    useEffect(() => {
        if (window.innerWidth < 640) { // Tailwind's 'sm' breakpoint
            setSidebarVisible(false);
        }
    }, []);

    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '') as Page;
            if (['dashboard', 'attendance', 'schedule', 'data', 'reports', 'settings'].includes(hash)) {
                setCurrentPage(hash);
            } else {
                setCurrentPage('dashboard');
            }
        };

        window.addEventListener('hashchange', handleHashChange);
        handleHashChange(); // Initial page load

        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const navigate = useCallback((page: Page) => {
        window.location.hash = page;
        if (window.innerWidth < 640) {
            setSidebarVisible(false);
        }
    }, []);

    const toggleTheme = () => {
        setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
    };

    return (
        <DataProvider>
            <div>
                <Sidebar 
                    currentPage={currentPage} 
                    navigate={navigate} 
                    isSidebarVisible={isSidebarVisible} 
                    setSidebarVisible={setSidebarVisible}
                    theme={theme}
                    toggleTheme={toggleTheme}
                />
                <div className={`p-4 transition-all duration-300 ease-in-out ${isSidebarVisible ? 'sm:ml-64' : 'sm:ml-0'}`}>
                    <div className="mt-14">
                         <MainContent currentPage={currentPage} navigate={navigate} />
                    </div>
                </div>
            </div>
        </DataProvider>
    );
};

export default App;