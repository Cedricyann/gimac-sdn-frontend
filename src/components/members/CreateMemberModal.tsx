// src/components/members/CreateMemberModal.tsx

import { useState } from 'react';
import * as apiService from '../../services/apiServices';
import { XMarkIcon, UserPlusIcon } from '@heroicons/react/24/outline';
import { isAxiosError } from 'axios';

interface CreateMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onAuthError: () => void;
}

const CreateMemberModal = ({ isOpen, onClose, onSuccess, onAuthError }: CreateMemberModalProps) => {
  const [nom, setNom] = useState('');
  const [code, setCode] = useState('');
  const [ip_simulee, setIpSimulee] = useState('');
  const [joinDate, setJoinDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom || !code || !ip_simulee || !joinDate) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    setIsLoading(true);
    setError(null);

    const memberData = { nom, code, ip_simulee, joinDate };

    try {
      await apiService.createMember(memberData);
      onSuccess();
      handleClose();
    } catch (err: any) {
      if (isAxiosError(err) && err.response?.status === 403) {
        setError(null);
        handleClose(); // Fermer ce modal
        onAuthError(); // Ouvrir le modal d'erreur
      } else {
        setError(err.response?.data?.error || "Une erreur est survenue lors de la création.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setNom('');
    setCode('');
    setIpSimulee('');
    setJoinDate(new Date().toISOString().split('T')[0]);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-slate-800">
        <button onClick={handleClose} className="absolute top-6 right-6 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700">
          <XMarkIcon className="h-6 w-6" />
        </button>
        <div className="border-b border-slate-200 bg-slate-50/50 p-8 dark:border-slate-700/80 dark:bg-slate-900/50">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
            <UserPlusIcon className="h-7 w-7 text-blue-600 dark:text-blue-500" />
            Ajouter un nouveau membre
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Remplissez les informations ci-dessous pour enregistrer un nouveau membre.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid max-h-[calc(80vh-200px)] grid-cols-1 gap-x-6 gap-y-4 overflow-y-auto p-8 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="memberName" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Nom <span className="text-red-500">*</span>
              </label>
              <input type="text" id="memberName" value={nom} onChange={(e) => setNom(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required />
            </div>
            <div>
              <label htmlFor="memberCode" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Code <span className="text-red-500">*</span>
              </label>
              <input type="text" id="memberCode" value={code} onChange={(e) => setCode(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required />
            </div>
            <div>
              <label htmlFor="memberIp" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Adresse IP <span className="text-red-500">*</span>
              </label>
              <input type="text" id="memberIp" value={ip_simulee} onChange={(e) => setIpSimulee(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="memberJoinDate" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Date d'adhésion <span className="text-red-500">*</span>
              </label>
              <input type="date" id="memberJoinDate" value={joinDate} onChange={(e) => setJoinDate(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required />
            </div>
            {error && <p className="text-sm text-red-500 md:col-span-2">{error}</p>}
          </div>
          <div className="flex justify-end gap-4 border-t border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700/80 dark:bg-slate-900/50">
            <button type="button" onClick={handleClose} className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">
              Annuler
            </button>
            <button type="submit" disabled={isLoading} className="flex items-center gap-2 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M2 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H9.5a1 1 0 0 0-1 1v7.293l2.646-2.647a.5.5 0 0 1 .708.708l-3.5 3.5a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L8.5 8.293V1a1 1 0 0 0-1-1H2z"/></svg>
              {isLoading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateMemberModal;