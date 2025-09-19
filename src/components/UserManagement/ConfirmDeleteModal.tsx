import React from 'react';
import { TrashIcon, WarningIcon } from './Icons';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
  itemName: string;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({ isOpen, onClose, onConfirm, isLoading, itemName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl dark:bg-slate-800 dark:border dark:border-slate-700" onClick={e => e.stopPropagation()}>
        <div className="p-8 text-center">
            <div className="w-16 h-16 mx-auto flex items-center justify-center bg-red-100 rounded-full dark:bg-red-900/50">
                <WarningIcon className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-800 dark:text-white">
                Supprimer l'utilisateur
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Voulez-vous vraiment supprimer l'utilisateur <strong>{itemName}</strong> ?<br/>Cette action est irréversible.
            </p>
        </div>
        <div className="flex justify-end gap-4 px-8 py-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-b-2xl">
          <button onClick={onClose} disabled={isLoading} className="px-6 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600 transition-colors">
            Annuler
          </button>
          <button onClick={onConfirm} disabled={isLoading} className="px-6 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-4 focus:ring-red-500/50 transition-colors">
            {isLoading ? 'Suppression...' : 'Supprimer'}
          </button>
        </div>
      </div>
    </div>
  );
};