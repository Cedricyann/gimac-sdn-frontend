import React from 'react';
// Nous réutilisons l'icône Warning de votre fichier Icons.tsx
import { WarningIcon } from '../UserManagement/Icons'; 

interface AuthorizationErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthorizationErrorModal: React.FC<AuthorizationErrorModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl dark:bg-slate-800 dark:border dark:border-slate-700" onClick={e => e.stopPropagation()}>
        <div className="p-8 text-center">
            {/* Nous utilisons un thème "orange" pour l'avertissement, différent du "rouge" de la suppression */}
            <div className="w-16 h-16 mx-auto flex items-center justify-center bg-orange-100 rounded-full dark:bg-orange-900/50">
                <WarningIcon className="w-8 h-8 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-800 dark:text-white">
                Accès non autorisé
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Vous ne disposez pas des permissions nécessaires pour accéder à cette ressource ou exécuter cette action.
            </p>
        </div>
        <div className="flex justify-end gap-4 px-8 py-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-b-2xl">
          <button 
            onClick={onClose} 
            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-colors w-full sm:w-auto"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};