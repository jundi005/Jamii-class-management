
import React, { ReactNode } from 'react';

interface CardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    colorClass?: string;
}

const Card: React.FC<CardProps> = ({ title, value, icon, colorClass = 'bg-primary-100 dark:bg-primary-900' }) => {
    return (
        <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md dark:bg-gray-800 dark:border-gray-700">
            <div className="flex items-center">
                <div className={`p-3 rounded-full ${colorClass}`}>
                    {icon}
                </div>
                <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500 truncate dark:text-gray-400">{title}</p>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
                </div>
            </div>
        </div>
    );
};

export default Card;
