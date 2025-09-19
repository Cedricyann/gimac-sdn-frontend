import React, { useState, useEffect } from 'react';
import { User, Role, UserFormData } from '../../types/models';
import { UserIcon, ErrorIcon } from './Icons';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: UserFormData, userId: number | null) => void;
  userToEdit: User | null;
  roles: Role[];
  isLoading: boolean;
}

export const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, onSave, userToEdit, roles, isLoading }) => {
  const [formData, setFormData] = useState<UserFormData>({ username: '', password: '', role_name: '' });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditMode = !!userToEdit;

  useEffect(() => {
    if (isOpen) {
      if (isEditMode && userToEdit) {
        setFormData({ username: userToEdit.username, role_name: userToEdit.role || '', password: '' });
        setConfirmPassword('');
      } else {
        setFormData({ username: '', password: '', role_name: '' });
        setConfirmPassword('');
      }
      setErrors({});
    }
  }, [userToEdit, isEditMode, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.username.trim()) newErrors.username = "Le nom d'utilisateur est obligatoire.";
    if (!formData.role_name) newErrors.role_name = 'Le rôle est obligatoire.';
    if (!isEditMode) {
      if (!formData.password) newErrors.password = 'Le mot de passe est obligatoire.';
      else if (formData.password.length < 8) newErrors.password = 'Au moins 8 caractères requis.';
      if (formData.password !== confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas.';
    } else if (formData.password && formData.password !== confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const dataToSend: UserFormData = { username: formData.username, role_name: formData.role_name };
      if (formData.password) dataToSend.password = formData.password;
      onSave(dataToSend, userToEdit?.id || null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-2xl dark:bg-slate-800 dark:border dark:border-slate-700" onClick={e => e.stopPropagation()}>
        <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-t-2xl">
          <h2 className="flex items-center gap-3 text-2xl font-extrabold text-slate-800 dark:text-white">
            <UserIcon />
            {isEditMode ? `Modifier l'utilisateur` : 'Créer un nouvel utilisateur'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isEditMode ? `Mettez à jour les informations de ${userToEdit.username}` : 'Définissez les informations de connexion et les permissions'}
          </p>
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-slate-500 rounded-full hover:bg-slate-200 hover:text-slate-800 dark:hover:bg-slate-700 dark:hover:text-white transition-all duration-200" aria-label="Fermer">✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-8 space-y-6 max-h-[65vh] overflow-y-auto">
            <div className="space-y-2">
              <label htmlFor="username" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Nom d'utilisateur <span className="text-red-500">*</span></label>
              <input type="text" id="username" name="username" value={formData.username} onChange={handleChange} readOnly={isEditMode} placeholder="Ex: jdupont" className={`block w-full px-4 py-3 text-slate-900 bg-slate-50 border-2 rounded-xl transition-colors duration-200 ${errors.username ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder-slate-500 focus:outline-none focus:ring-4 ${isEditMode ? 'cursor-not-allowed bg-slate-100 dark:bg-slate-800/60' : ''}`} />
              <p className="text-xs text-slate-500 dark:text-slate-400">Identifiant unique pour la connexion.</p>
              {errors.username && <p className="flex items-center gap-2 text-xs font-semibold text-red-500"><ErrorIcon/>{errors.username}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="role_name" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Rôle <span className="text-red-500">*</span></label>
              <select id="role_name" name="role_name" value={formData.role_name} onChange={handleChange} className={`block w-full px-4 py-3 text-slate-900 bg-slate-50 border-2 rounded-xl transition-colors duration-200 ${errors.role_name ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder-slate-500 focus:outline-none focus:ring-4`}>
                <option value="">Sélectionner un rôle</option>
                {roles.map(role => <option key={role.id} value={role.name}>{role.name}</option>)}
              </select>
              <p className="text-xs text-slate-500 dark:text-slate-400">Niveau de permissions dans l'application.</p>
              {errors.role_name && <p className="flex items-center gap-2 text-xs font-semibold text-red-500"><ErrorIcon/>{errors.role_name}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Mot de passe {!isEditMode && <span className="text-red-500">*</span>}</label>
              <input type="password" id="password" name="password" value={formData.password || ''} onChange={handleChange} placeholder={isEditMode ? 'Laisser vide pour ne pas changer' : '••••••••'} className={`block w-full px-4 py-3 text-slate-900 bg-slate-50 border-2 rounded-xl transition-colors duration-200 ${errors.password ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder-slate-500 focus:outline-none focus:ring-4`} />
              <p className="text-xs text-slate-500 dark:text-slate-400">{isEditMode ? 'Laissez vide pour conserver le mot de passe actuel.' : 'Minimum 8 caractères.'}</p>
              {errors.password && <p className="flex items-center gap-2 text-xs font-semibold text-red-500"><ErrorIcon/>{errors.password}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Confirmer le mot de passe {(!isEditMode || formData.password) && <span className="text-red-500">*</span>}</label>
              <input type="password" id="confirmPassword" name="confirmPassword" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Répéter le mot de passe" className={`block w-full px-4 py-3 text-slate-900 bg-slate-50 border-2 rounded-xl transition-colors duration-200 ${errors.confirmPassword ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200 focus:border-blue-500 focus:ring-blue-500/20'} dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:placeholder-slate-500 focus:outline-none focus:ring-4`} />
              {errors.confirmPassword && <p className="flex items-center gap-2 text-xs font-semibold text-red-500"><ErrorIcon/>{errors.confirmPassword}</p>}
            </div>
          </div>
          <div className="flex justify-end gap-4 px-8 py-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-b-2xl">
            <button type="button" onClick={onClose} disabled={isLoading} className="px-6 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 dark:hover:bg-slate-600 transition-colors">Annuler</button>
            <button type="submit" disabled={isLoading} className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-colors">
              {isLoading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};