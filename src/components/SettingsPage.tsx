import React, { useState, useEffect } from 'react';
import { getProfile, updateProfile, updatePreferences, removeAvatar, uploadAvatar, updatePassword } from '../services/apiServices'; //

import { User } from '../types/models'; //
import { 
  UserCircleIcon, ShieldCheckIcon, Cog8ToothIcon, ArrowPathIcon, 
  ComputerDesktopIcon, DevicePhoneMobileIcon, AtSymbolIcon
} from '@heroicons/react/24/outline';

// --- Types locaux pour le composant ---
type ProfileData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

// --- Le composant principal ---
const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [profileForm, setProfileForm] = useState<ProfileData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [preferences, setPreferences] = useState({
    darkMode: false,
    emailNotifications: true,
    securityNotifications: true,
    systemNotifications: true,
  });
  const [isUploading, setIsUploading] = useState(false);

  // --- Chargement des données au montage du composant ---
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await getProfile(); //
        const user = response.data;
        setCurrentUser(user);
        setProfileForm({
          firstName: user.first_name || '', //
          lastName: user.last_name || '', //
          email: user.email || '', //
          phone: user.phone_number || '', //
        });
        // Initialiser les préférences depuis les données de l'utilisateur
        if (user.preferences) {
          setPreferences(prev => ({ ...prev, ...user.preferences })); //
        }
      } catch (error) {
        console.error("Erreur lors de la récupération du profil:", error);
        // Gérer l'erreur, par exemple, afficher une notification
      }
    };

    fetchUserData();
  }, []);

  // --- Gestionnaires d'événements ---

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  const handleChangePassword = async () => {
    // Validation
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmNewPassword) {
      alert("Veuillez remplir tous les champs de mot de passe.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      alert("Les nouveaux mots de passe ne correspondent pas !");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      alert("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    try {
      // Appel de l'API
      await updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      alert("Mot de passe mis à jour avec succès !");
      // Réinitialiser le formulaire
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
    } catch (error: any) {
      console.error("Erreur lors de la mise à jour du mot de passe:", error);
      const errorMessage = error.response?.data?.error || "Échec de la mise à jour. Avez-vous saisi le bon mot de passe actuel ?";
      alert(errorMessage);
    }
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveChanges = async () => {
    if (!profileForm.firstName || !profileForm.lastName || !profileForm.email) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    try {
      const response = await updateProfile(profileForm); //
      setCurrentUser(response.data);
      alert("Profil mis à jour avec succès !");
    } catch (error) {
      console.error("Erreur lors de la mise à jour du profil:", error);
      alert("Une erreur est survenue.");
    }
  };

  const handleResetForm = () => {
    if (currentUser) {
      setProfileForm({
        firstName: currentUser.first_name || '', //
        lastName: currentUser.last_name || '', //
        email: currentUser.email || '', //
        phone: currentUser.phone_number || '', //
      });
    }
  };
  
  const handlePreferenceChange = async (key: keyof typeof preferences, value: any) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    try {
      await updatePreferences(newPreferences); //
      // Idéalement, afficher une notification de succès discrète
    } catch (error) {
      console.error("Erreur lors de la mise à jour des préférences:", error);
      // Revenir à l'état précédent en cas d'erreur
      setPreferences(prev => ({ ...prev, [key]: !value }));
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('avatar', file);

      setIsUploading(true);
      try {
        // Appelle la fonction de votre service API
        const response = await uploadAvatar(formData);
        // Met à jour l'utilisateur localement avec la nouvelle URL d'avatar
        setCurrentUser(response.data.user); 
        alert("Avatar mis à jour avec succès !");
      } catch (error) {
        console.error("Erreur lors de l'envoi de l'avatar:", error);
        alert("Échec du téléversement de l'avatar.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer votre avatar ?")) {
      try {
        await removeAvatar(); //
        setCurrentUser(prev => prev ? { ...prev, avatar_url: null } : null); //
        alert("Avatar supprimé avec succès.");
      } catch (error) {
        console.error("Erreur lors de la suppression de l'avatar:", error);
        alert("Une erreur est survenue.");
      }
    }
  };

  // --- Rendu du composant ---

  if (!currentUser) {
    return <div>Chargement du profil...</div>;
  }

  const getInitials = () => {
    const firstName = currentUser.first_name || ''; //
    const lastName = currentUser.last_name || ''; //
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="dark:bg-slate-900 dark:text-slate-200">
      <div className="page-header border-b-2 border-slate-200 dark:border-slate-700 pb-6 mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Paramètres Utilisateur</h1>
      </div>

      <div className="tabs-container bg-white dark:bg-slate-800 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
        {/* Entêtes des onglets */}
        <div className="tabs-header flex border-b border-slate-200 dark:border-slate-700">
          <TabButton icon={UserCircleIcon} label="Profil" tabName="profile" activeTab={activeTab} setActiveTab={setActiveTab} />
          <TabButton icon={ShieldCheckIcon} label="Sécurité" tabName="security" activeTab={activeTab} setActiveTab={setActiveTab} />
          <TabButton icon={Cog8ToothIcon} label="Préférences" tabName="preferences" activeTab={activeTab} setActiveTab={setActiveTab} />
          <TabButton icon={ComputerDesktopIcon} label="Sessions" tabName="sessions" activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>

        {/* Contenu des onglets */}
        <div className="p-8">
          {activeTab === 'profile' && <ProfileTab user={currentUser} form={profileForm} onChange={handleProfileChange} onSave={handleSaveChanges} onReset={handleResetForm} onRemoveAvatar={handleRemoveAvatar} getInitials={getInitials} onAvatarUpload={handleAvatarUpload} isUploading={isUploading}/>}
         {activeTab === 'security' && (
            <SecurityTab 
              twoFactorEnabled={currentUser.two_factor_enabled}
              passwordForm={passwordForm}
              onPasswordChange={handlePasswordChange}
              onPasswordSave={handleChangePassword}
            />
          )}
          {activeTab === 'preferences' && <PreferencesTab preferences={preferences} onPreferenceChange={handlePreferenceChange} />}
          {activeTab === 'sessions' && <SessionsTab />}
        </div>
      </div>
    </div>
  );
};

// --- Sous-composants pour chaque onglet ---

const TabButton = ({ icon: Icon, label, tabName, activeTab, setActiveTab }: any) => (
  <button 
    onClick={() => setActiveTab(tabName)}
    className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-semibold transition-colors duration-200 
      ${activeTab === tabName 
        ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400 bg-blue-50 dark:bg-slate-700/50' 
        : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'}`
    }>
    <Icon className="h-5 w-5" />
    <span>{label}</span>
  </button>
);

const ProfileTab = ({ user, form, onChange, onSave, onReset, onRemoveAvatar, getInitials, onAvatarUpload, isUploading }: any) => (
  <div>
    <SectionHeader title="Informations personnelles" description="Gérez vos informations de profil et votre avatar" />
    <div className="mt-6">
      <div className="flex items-center gap-6 mb-8">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold">
          {user.avatar_url ? <img src={user.avatar_url} alt="Avatar" className="w-full h-full rounded-full object-cover" /> : getInitials()} {/* */}
        </div>
        <div className="flex flex-col gap-2">
           <button 
             onClick={() => document.getElementById('avatarUploadInput')?.click()} 
             className="btn-secondary text-sm"
             disabled={isUploading}
           >
             {isUploading ? 'Chargement...' : "Changer l'avatar"}
           </button>
           {/* ✅ MODIFIÉ: Ajout du gestionnaire onChange */}
           <input 
             type="file" 
             id="avatarUploadInput" 
             className="hidden" 
             accept="image/png, image/jpeg"
             onChange={onAvatarUpload}
           />
           <button 
             onClick={onRemoveAvatar} 
             className="btn-secondary text-sm"
             disabled={isUploading}
           >
             Supprimer
           </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField label="Prénom" name="firstName" value={form.firstName} onChange={onChange} required />
        <InputField label="Nom" name="lastName" value={form.lastName} onChange={onChange} required />
        <InputField label="Adresse e-mail" name="email" type="email" value={form.email} onChange={onChange} required />
        <InputField label="Téléphone" name="phone" type="tel" value={form.phone} onChange={onChange} />
        <InputField label="Nom d'utilisateur" name="username" value={user.username} readOnly /> {/* */}
        <InputField label="Rôle" name="role" value={user.role} readOnly /> {/* */}
      </div>
      <div className="mt-8 flex gap-4">
        <button onClick={onSave} className="btn-primary">Enregistrer les modifications</button>
        <button onClick={onReset} className="btn-secondary">Annuler</button>
      </div>
    </div>
  </div>
);

const SecurityTab = ({ 
  twoFactorEnabled, 
  passwordForm, 
  onPasswordChange, 
  onPasswordSave 
}: { 
  twoFactorEnabled: boolean, 
  passwordForm: any, 
  onPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
  onPasswordSave: () => void
}) => (
    <div>
        <SectionHeader title="Changer le mot de passe" description="Modifiez votre mot de passe pour sécuriser votre compte" />
         <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
             <InputField 
               label="Mot de passe actuel" 
               name="currentPassword" 
               type="password" 
               value={passwordForm.currentPassword}
               onChange={onPasswordChange}
               required 
             />
             <InputField 
               label="Nouveau mot de passe" 
               name="newPassword" 
               type="password" 
               value={passwordForm.newPassword}
               onChange={onPasswordChange}
               required 
             />
             <InputField 
               label="Confirmer le nouveau mot de passe" 
               name="confirmNewPassword" 
               type="password" 
               value={passwordForm.confirmNewPassword}
               onChange={onPasswordChange}
               required 
             />
         </div>
         <div className="mt-8">
             <button onClick={onPasswordSave} className="btn-primary">Changer le mot de passe</button>
         </div>

         <div className="mt-12">
            <SectionHeader title="Authentification à deux facteurs" description="Renforcez la sécurité de votre compte avec l'authentification 2FA" />
            <div className="mt-6">
                <ToggleSwitch label="Activer l'authentification 2FA" enabled={twoFactorEnabled} onChange={() => { /* Logique 2FA à implémenter */ }} />
            </div>
         </div>
    </div>
);

const PreferencesTab = ({ preferences, onPreferenceChange }: any) => (
  <div>
    <SectionHeader title="Apparence et interface" description="Personnalisez l'apparence de votre interface" />
    <div className="mt-6 space-y-6">
       <ToggleSwitch 
        label="Thème sombre" 
        description="Activez le mode sombre pour réduire la fatigue oculaire"
        enabled={preferences.darkMode}
        onChange={(val: boolean) => onPreferenceChange('darkMode', val)}
       />
    </div>
     <div className="mt-12">
        <SectionHeader title="Notifications" description="Gérez vos préférences de notification" />
        <div className="mt-6 space-y-6">
           <ToggleSwitch 
            label="Notifications par e-mail" 
            description="Recevez des notifications importantes par e-mail"
            enabled={preferences.emailNotifications}
            onChange={(val: boolean) => onPreferenceChange('emailNotifications', val)}
           />
           <ToggleSwitch 
            label="Notifications de sécurité" 
            description="Alertes pour les connexions suspectes et les changements de sécurité"
            enabled={preferences.securityNotifications}
            onChange={(val: boolean) => onPreferenceChange('securityNotifications', val)}
           />
           <ToggleSwitch 
            label="Notifications système" 
            description="Alertes pour les mises à jour système et la maintenance"
            enabled={preferences.systemNotifications}
            onChange={(val: boolean) => onPreferenceChange('systemNotifications', val)}
           />
        </div>
     </div>
  </div>
);

const SessionsTab = () => (
    <div>
      <SectionHeader title="Sessions actives" description="Gérez vos sessions de connexion actives" />
      <div className="mt-6 space-y-4">
        <div className="session-item current">
            <div className="flex-grow flex items-center gap-4">
                <ComputerDesktopIcon className="h-8 w-8 text-green-500"/>
                <div>
                    <h4 className="font-semibold text-slate-800 dark:text-slate-100">Chrome sur Windows • Paris, France</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Il y a 2 minutes</p>
                </div>
            </div>
            <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/50 dark:text-green-400 px-2 py-1 rounded-full">Actuelle</span>
        </div>
        <div className="session-item">
            <div className="flex-grow flex items-center gap-4">
                <DevicePhoneMobileIcon className="h-8 w-8 text-slate-500"/>
                <div>
                    <h4 className="font-semibold text-slate-800 dark:text-slate-100">Safari sur iPhone • Marseille, France</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Il y a 1 jour</p>
                </div>
            </div>
            <button className="btn-secondary text-sm">Révoquer</button>
        </div>
      </div>
       <div className="mt-8">
            <button className="btn-danger">Révoquer toutes les autres sessions</button>
       </div>
    </div>
);


// --- Composants utilitaires ---

const SectionHeader = ({ title, description }: { title: string, description: string }) => (
  <div>
    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{description}</p>
  </div>
);

const InputField = ({ label, name, type = 'text', value, onChange, readOnly = false, required = false }: any) => (
  <div>
    <label htmlFor={name} className={`block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 ${required ? "after:content-['*'] after:ml-0.5 after:text-red-500" : ""}`}>
      {label}
    </label>
    <input
      type={type}
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      readOnly={readOnly}
      className="form-input w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400
                 focus:outline-none focus:ring-blue-500 focus:border-blue-500
                 read-only:bg-slate-50 dark:read-only:bg-slate-700 read-only:cursor-not-allowed"
    />
  </div>
);

const ToggleSwitch = ({ label, description, enabled, onChange }: any) => (
    <div className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
      <div className="flex-grow">
        <h4 className="font-semibold text-slate-800 dark:text-slate-100">{label}</h4>
        {description && <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`${enabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}
          relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
      >
        <span
          className={`${enabled ? 'translate-x-6' : 'translate-x-1'}
            inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
        />
      </button>
    </div>
  );


export default SettingsPage;