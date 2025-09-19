import React from 'react';
import { MagnifyingGlassIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

// Définition des types pour les filtres
export interface LogFilters {
  searchTerm: string;
  action: string;
  resource: string;
}

interface AuditLogFiltersProps {
  filters: LogFilters;
  onFilterChange: (filters: LogFilters) => void;
  onReset: () => void;
}

export const AuditLogFilters: React.FC<AuditLogFiltersProps> = ({ filters, onFilterChange, onReset }) => {
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onFilterChange({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-lg dark:bg-slate-800 dark:border-slate-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
        
        {/* Barre de recherche */}
        <div className="relative lg:col-span-5">
            <label htmlFor="searchTerm" className="block text-sm font-semibold text-slate-700 mb-2 dark:text-slate-300">Rechercher</label>
            <MagnifyingGlassIcon className="pointer-events-none absolute bottom-3.5 left-4 h-5 w-5 text-slate-400" />
            <input 
                type="text" 
                id="searchTerm"
                name="searchTerm"
                value={filters.searchTerm}
                onChange={handleChange}
                placeholder="Utilisateur, action, IP..." 
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-gray-800 transition placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-200 dark:placeholder:text-slate-500"
            />
        </div>
        
        {/* Filtre par Action */}
        <div className="lg:col-span-2">
            <label htmlFor="action" className="block text-sm font-semibold text-slate-700 mb-2 dark:text-slate-300">Action</label>
            <select id="action" name="action" value={filters.action} onChange={handleChange} className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-3 px-4 text-gray-800 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-200">
                <option value="">Toutes</option>
                <option value="LOGIN">Connexion</option>
                <option value="LOGOUT">Déconnexion</option>
                <option value="CREATE">Création</option>
                <option value="UPDATE">Modification</option>
                <option value="DELETE">Suppression</option>
            </select>
        </div>
        
        {/* Filtre par Ressource */}
        <div className="lg:col-span-2">
            <label htmlFor="resource" className="block text-sm font-semibold text-slate-700 mb-2 dark:text-slate-300">Ressource</label>
            <select id="resource" name="resource" value={filters.resource} onChange={handleChange} className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-3 px-4 text-gray-800 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-200">
                <option value="">Toutes</option>
                <option value="USER">Utilisateur</option>
                <option value="MEMBER">Membre</option>
                <option value="TUNNEL">Tunnel</option>
                <option value="POLICY">Politique</option>
                <option value="SYSTEM">Système</option>
            </select>
        </div>

        {/* Bouton Réinitialiser */}
        <div className="lg:col-span-3">
             <button 
                onClick={onReset}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-slate-100 rounded-xl shadow-sm hover:bg-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-500/20 transition-all dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
            >
                <ArrowPathIcon className="w-5 h-5" />
                Réinitialiser les filtres
            </button>
        </div>

      </div>
    </div>
  );
};