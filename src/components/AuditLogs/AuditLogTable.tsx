import React from 'react';
import { AuditLog } from '../../types/models';
import { EyeIcon } from '@heroicons/react/24/outline';

interface AuditLogTableProps {
  logs: AuditLog[];
  onViewDetails: (log: AuditLog) => void;
}

// --- Fonctions Utilitaires ---
const formatTimestamp = (timestamp: string | null) => {
  if (!timestamp) return 'N/A';
  return new Date(timestamp).toLocaleString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
};

// ✅ ÉTAPE 1: Définir un type strict pour les couleurs possibles.
type ActionColor = 'blue' | 'slate' | 'green' | 'amber' | 'red';

const getActionLabel = (action: string): { label: string; color: ActionColor } => {
    // Simplifie les noms d'action pour l'affichage et retourne une couleur de type ActionColor.
    if (action.includes('LOGIN')) return { label: 'Connexion', color: 'blue' };
    if (action.includes('LOGOUT')) return { label: 'Déconnexion', color: 'slate' };
    if (action.includes('CREATE')) return { label: 'Création', color: 'green' };
    if (action.includes('UPDATE')) return { label: 'Modification', color: 'amber' };
    if (action.includes('DELETE')) return { label: 'Suppression', color: 'red' };
    return { label: action, color: 'slate' };
};

const ActionBadge: React.FC<{ action: string }> = ({ action }) => {
    const { label, color } = getActionLabel(action);
    
    // ✅ ÉTAPE 2: Définir l'objet en utilisant le type Record<Key, Value>.
    // TypeScript sait maintenant que les clés de cet objet sont de type ActionColor.
    const colorClasses: Record<ActionColor, string> = {
      blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
      slate: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
      green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
      amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
      red: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
    };
  
    // ✅ ÉTAPE 3: L'erreur a disparu car TypeScript sait que `color` est une clé valide de `colorClasses`.
    return <span className={`px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full ${colorClasses[color]}`}>{label}</span>;
};


export const AuditLogTable: React.FC<AuditLogTableProps> = ({ logs, onViewDetails }) => {
  return (
    <div className="overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-lg dark:bg-slate-800 dark:border-slate-700">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700/50 dark:text-slate-300">
            <tr>
              <th scope="col" className="px-6 py-4 font-bold">Horodatage</th>
              <th scope="col" className="px-6 py-4 font-bold">Utilisateur</th>
              <th scope="col" className="px-6 py-4 font-bold">Action</th>
              <th scope="col" className="px-6 py-4 font-bold">Détails</th>
              <th scope="col" className="px-6 py-4 font-bold">Adresse IP</th>
              <th scope="col" className="px-6 py-4 font-bold text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="bg-white border-b dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <td className="px-6 py-4 font-mono text-xs">{formatTimestamp(log.timestamp)}</td>
                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{log.user || 'N/A'}</td>
                <td className="px-6 py-4"><ActionBadge action={log.action} /></td>
                <td className="px-6 py-4 max-w-xs truncate" title={log.details || ''}>{log.details}</td>
                <td className="px-6 py-4 font-mono text-xs">
                  <span className="px-2 py-1 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                    {log.ip_address || 'N/A'}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button onClick={() => onViewDetails(log)} className="p-2 text-slate-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" title="Voir les détails">
                    <EyeIcon className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};