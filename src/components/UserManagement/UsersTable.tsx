import React from 'react';
import { User } from '../../types/models';
import { EditIcon, TrashIcon } from './Icons'; // Nous créerons ce fichier d'icônes plus tard

interface UsersTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

const formatDate = (dateString?: string | null): string => {
  if (!dateString) return 'Jamais';
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
};

const RoleBadge: React.FC<{ role: string | null }> = ({ role }) => {
  const baseClasses = "px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full";
  
  switch (role) {
    case 'Administrateur Réseau':
      return <span className={`${baseClasses} bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300`}>Admin</span>;
    case 'Opérateur Réseau':
      return <span className={`${baseClasses} bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300`}>Opérateur</span>;
    case 'Auditeur':
      return <span className={`${baseClasses} bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300`}>Auditeur</span>;
    default:
      return <span className={`${baseClasses} bg-slate-100 text-slate-600`}>N/A</span>;
  }
};


export const UsersTable: React.FC<UsersTableProps> = ({ users, onEdit, onDelete }) => {
  return (
    <div className="overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-lg dark:bg-slate-800 dark:border-slate-700">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
          <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700/50 dark:text-slate-300">
            <tr>
              <th scope="col" className="px-6 py-4 font-bold">Nom d'utilisateur</th>
              <th scope="col" className="px-6 py-4 font-bold">Rôle</th>
              <th scope="col" className="px-6 py-4 font-bold">Date de Création</th>
              <th scope="col" className="px-6 py-4 font-bold">Dernière Connexion</th>
              <th scope="col" className="px-6 py-4 font-bold text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="bg-white border-b dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap dark:text-white">
                  {user.username}
                </td>
                <td className="px-6 py-4">
                  <RoleBadge role={user.role} />
                </td>
                <td className="px-6 py-4">
                  {formatDate(user.date_created)}
                </td>
                <td className={`px-6 py-4 ${!user.last_login ? 'italic text-amber-600 dark:text-amber-500' : ''}`}>
                  {formatDate(user.last_login)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center space-x-3">
                    <button onClick={() => onEdit(user)} className="p-2 text-emerald-600 rounded-full hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors" title="Modifier">
                      <EditIcon />
                    </button>
                    <button onClick={() => onDelete(user)} className="p-2 text-red-600 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors" title="Supprimer">
                      <TrashIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};