import React, { useState, useEffect, useCallback } from 'react';
import { User, Role, UserFormData } from '../../types/models';
import { getUsers, getRoles, createUser, updateUser, deleteUser } from '../../services/apiServices';
import { UsersTable } from './UsersTable';
import { UserFormModal } from './UserFormModal';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { AddIcon } from './Icons';

export const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // États pour les modals
  const [isFormModalOpen, setFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  
  // États pour l'utilisateur sélectionné
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const fetchUsersAndRoles = useCallback(async () => {
    setIsLoading(true);
    try {
      const [usersResponse, rolesResponse] = await Promise.all([getUsers(), getRoles()]);
      setUsers(usersResponse.data);
      setRoles(rolesResponse.data);
      setError(null);
    } catch (err) {
      setError("Erreur lors de la récupération des données. Veuillez réessayer.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsersAndRoles();
  }, [fetchUsersAndRoles]);

  // --- Gestionnaires d'événements ---

  const handleOpenCreateModal = () => {
    setUserToEdit(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (user: User) => {
    setUserToEdit(user);
    setFormModalOpen(true);
  };

  const handleOpenDeleteModal = (user: User) => {
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const handleCloseModals = () => {
    setFormModalOpen(false);
    setDeleteModalOpen(false);
    setUserToEdit(null);
    setUserToDelete(null);
  };

  const handleSaveUser = async (data: UserFormData, userId: number | null) => {
    setIsLoading(true);
    try {
      if (userId) {
        await updateUser(userId, data);
      } else {
        await createUser(data);
      }
      await fetchUsersAndRoles(); // Recharger les données
      handleCloseModals();
    } catch (err) {
      console.error("Erreur lors de l'enregistrement:", err);
      setError("L'enregistrement a échoué.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsLoading(true);
    try {
      await deleteUser(userToDelete.id);
      await fetchUsersAndRoles(); // Recharger les données
      handleCloseModals();
    } catch (err) {
      console.error("Erreur lors de la suppression:", err);
      setError("La suppression a échoué.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* En-tête de la page */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Gestion des Utilisateurs</h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Créez, modifiez et gérez les accès des utilisateurs.</p>
        </div>
        <button 
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 rounded-xl shadow-md hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all"
        >
            <AddIcon />
            Ajouter un utilisateur
        </button>
      </div>
      
      {/* Contenu principal */}
      {isLoading && <p>Chargement des utilisateurs...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!isLoading && !error && (
        <UsersTable users={users} onEdit={handleOpenEditModal} onDelete={handleOpenDeleteModal} />
      )}

      {/* Modals */}
      <UserFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseModals}
        onSave={handleSaveUser}
        userToEdit={userToEdit}
        roles={roles}
        isLoading={isLoading}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseModals}
        onConfirm={handleConfirmDelete}
        isLoading={isLoading}
        itemName={userToDelete?.username || ''}
      />
    </div>
  );
};