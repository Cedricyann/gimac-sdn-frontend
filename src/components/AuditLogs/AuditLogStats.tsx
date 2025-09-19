import React, { useMemo } from 'react';
import { AuditLog } from '../../types/models';
import { 
    ClipboardDocumentListIcon, 
    UserCircleIcon, 
    PencilSquareIcon, 
    ExclamationTriangleIcon 
} from '@heroicons/react/24/outline';

interface AuditLogStatsProps {
  logs: AuditLog[];
}

// Sous-composant pour une seule carte de statistique
const StatCard: React.FC<{ title: string; value: number; Icon: React.ElementType; colorClass: string; }> = 
({ title, value, Icon, colorClass }) => (
    <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-lg dark:bg-slate-800 dark:border-slate-700">
        <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">{title}</span>
            <div className={`w-12 h-12 flex items-center justify-center rounded-xl text-white ${colorClass}`}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
        <p className="mt-4 text-4xl font-extrabold text-slate-800 dark:text-white">
            {value.toLocaleString('fr-FR')}
        </p>
    </div>
);


export const AuditLogStats: React.FC<AuditLogStatsProps> = ({ logs }) => {
    // useMemo permet de ne recalculer les stats que si la liste des logs change
    const stats = useMemo(() => {
        const total = logs.length;
        const logins = logs.filter(log => log.action.includes('LOGIN')).length;
        const updates = logs.filter(log => log.action.includes('UPDATE')).length;
        // Vous pouvez définir une liste d'actions considérées comme des erreurs
        const errors = logs.filter(log => log.action.includes('FAILED')).length;

        return { total, logins, updates, errors };
    }, [logs]);

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard 
                title="Total Logs" 
                value={stats.total} 
                Icon={ClipboardDocumentListIcon}
                colorClass="bg-gradient-to-br from-blue-500 to-indigo-500"
            />
            <StatCard 
                title="Connexions" 
                value={stats.logins} 
                Icon={UserCircleIcon}
                colorClass="bg-gradient-to-br from-emerald-500 to-green-500"
            />
            <StatCard 
                title="Modifications" 
                value={stats.updates} 
                Icon={PencilSquareIcon}
                colorClass="bg-gradient-to-br from-amber-500 to-orange-500"
            />
            <StatCard 
                title="Erreurs" 
                value={stats.errors} 
                Icon={ExclamationTriangleIcon}
                colorClass="bg-gradient-to-br from-red-500 to-rose-500"
            />
        </div>
    );
};