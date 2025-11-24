// src/components/members/EditMemberModal.tsx

import { useState, useEffect } from 'react';
import { Member } from '../../types/models';
import { isAxiosError } from 'axios';
import * as apiService from '../../services/apiServices';
import { XMarkIcon, PencilSquareIcon } from '@heroicons/react/24/outline';

interface EditMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onAuthError: () => void;
  member: Member | null;
}

// ✅ DÉFINIR UN TYPE POUR LE FORMULAIRE
type MemberFormData = {
  nom: string;
  code: string;
  ip_simulee: string;
  status: 'active' | 'inactive';
  joinDate: string;
};

const EditMemberModal = ({ isOpen, onClose, onSuccess, member, onAuthError }: EditMemberModalProps) => {
  // ✅ UTILISER LE TYPE EXPLICITE POUR L'ÉTAT
  const [formData, setFormData] = useState<MemberFormData>({
    nom: '',
    code: '',
    ip_simulee: '',
    status: 'active',
    joinDate: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (member) {
      setFormData({
        nom: member.nom,
        code: member.code,
        ip_simulee: member.ip_simulee || '',
        status: member.status,
        joinDate: member.joinDate.split('T')[0]
      });
    }
  }, [member]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // ✅ ASSURER LE TYPAGE CORRECT POUR 'status'
    if (name === 'status') {
      setFormData(prev => ({ ...prev, status: value as 'active' | 'inactive' }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;

    setIsLoading(true);
    setError(null);

    try {
      // L'erreur est maintenant résolue car `formData` a le bon type.
      await apiService.updateMember(member.id, formData);
      onSuccess();
      handleClose();
    } catch (err: any) {
      if (isAxiosError(err) && err.response?.status === 403) {
        setError(null);
        handleClose(); // Fermer ce modal
        onAuthError(); // Ouvrir le modal d'erreur
      } else {
        setError(err.response?.data?.error || "Une erreur est survenue.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  if (!isOpen || !member) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-slate-800">
        <button onClick={handleClose} className="absolute top-6 right-6 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700">
          <XMarkIcon className="h-6 w-6" />
        </button>
        <div className="border-b border-slate-200 bg-slate-50/50 p-8 dark:border-slate-700/80 dark:bg-slate-900/50">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
            <PencilSquareIcon className="h-7 w-7 text-yellow-500" />
            Modifier le membre "{member.nom}"
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Mettez à jour les informations du membre.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="grid max-h-[calc(80vh-200px)] grid-cols-1 gap-x-6 gap-y-4 overflow-y-auto p-8 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="nom" className="mb-2 block text-sm font-semibold">Nom</label>
              <input type="text" id="nom" name="nom" value={formData.nom} onChange={handleChange} className="form-input w-full rounded-lg" required />
            </div>
            <div>
              <label htmlFor="code" className="mb-2 block text-sm font-semibold">Code</label>
              <input type="text" id="code" name="code" value={formData.code} onChange={handleChange} className="form-input w-full rounded-lg" required />
            </div>
            <div>
              <label htmlFor="ip_simulee" className="mb-2 block text-sm font-semibold">Adresse IP</label>
              <input type="text" id="ip_simulee" name="ip_simulee" value={formData.ip_simulee} onChange={handleChange} className="form-input w-full rounded-lg" required />
            </div>
            <div>
              <label htmlFor="joinDate" className="mb-2 block text-sm font-semibold">Date d'adhésion</label>
              <input type="date" id="joinDate" name="joinDate" value={formData.joinDate} onChange={handleChange} className="form-input w-full rounded-lg" required />
            </div>
            <div>
              <label htmlFor="status" className="mb-2 block text-sm font-semibold">Statut</label>
              <select id="status" name="status" value={formData.status} onChange={handleChange} className="form-select w-full cursor-pointer rounded-lg">
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
              </select>
            </div>
            {error && <p className="text-sm text-red-500 md:col-span-2">{error}</p>}
          </div>
          <div className="flex justify-end gap-4 border-t border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700/80 dark:bg-slate-900/50">
            <button type="button" onClick={handleClose} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={isLoading} className="btn-primary flex items-center gap-2 bg-gradient-to-br from-green-600 to-teal-500">
              {isLoading ? 'Sauvegarde...' : 'Sauvegarder les changements'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMemberModal;