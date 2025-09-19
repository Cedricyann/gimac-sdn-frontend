import React from 'react';
import { AuditLog } from '../../types/models';
import { InformationCircleIcon } from '@heroicons/react/24/outline';

interface LogDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  log: AuditLog | null;
}

const DetailItem: React.FC<{ label: string; value: string | number | null; isCode?: boolean }> = ({ label, value, isCode }) => (
    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl dark:bg-slate-700/50 dark:border-slate-600">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">{label}</p>
        {isCode ? (
            <p className="mt-1 font-mono text-sm text-indigo-600 dark:text-indigo-400">{value || 'N/A'}</p>
        ) : (
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{value || 'N/A'}</p>
        )}
    </div>
);

export const LogDetailModal: React.FC<LogDetailModalProps> = ({ isOpen, onClose, log }) => {
  if (!isOpen || !log) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-3xl mx-4 bg-white rounded-2xl shadow-2xl dark:bg-slate-800 dark:border dark:border-slate-700" onClick={e => e.stopPropagation()}>
        <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-t-2xl">
          <h2 className="flex items-center gap-3 text-xl font-extrabold text-slate-800 dark:text-white">
            <InformationCircleIcon className="w-6 h-6 text-blue-500" />
            Détails du Journal #{log.id}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enregistré le {new Date(log.timestamp).toLocaleString('fr-FR')}
          </p>
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-slate-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Fermer">✕</button>
        </div>
        
        <div className="p-8 max-h-[70vh] overflow-y-auto space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <DetailItem label="Utilisateur" value={log.user} />
                <DetailItem label="Action" value={log.action} isCode />
                <DetailItem label="Adresse IP" value={log.ip_address} isCode />
                <DetailItem label="Type de ressource" value={log.resource_type} />
                <DetailItem label="ID de ressource" value={log.resource_id} isCode />
            </div>
            <div>
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Détails de l'événement</h4>
                <p className="mt-2 p-4 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-600 dark:bg-slate-900/50 dark:border-slate-700 dark:text-slate-300">
                    {log.details || "Aucun détail supplémentaire."}
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};