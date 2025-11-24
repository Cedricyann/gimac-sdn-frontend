import { useState } from 'react';
import { Bars3Icon, MagnifyingGlassIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { User } from '../types/models';

// Ajout des types pour les props pour la cohérence avec TypeScript
interface TopbarProps {
  onMenuClick: () => void;
  onThemeToggle: () => void;
  theme: string;
  user: User | null;
  isLoading: boolean;
}

const Topbar = ({ onMenuClick, onThemeToggle, theme, user, isLoading }: TopbarProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  let userName: string;
  let userInitials: string;

  if (isLoading) {
    userName = 'Chargement...';
    userInitials = '...';
  } else if (user) {
    // Vous pouvez choisir d'afficher le rôle (user.role) ou le nom d'utilisateur (user.username)
    userName = user.username; 
    userInitials = user.username.substring(0, 2).toUpperCase();
  } else {
    userName = 'Non connecté';
    userInitials = '??';
  }
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex h-[70px] items-center justify-between border-b border-slate-200 bg-white/80 px-8 shadow-sm backdrop-blur-lg dark:border-slate-700/80 dark:bg-slate-900/80">
      {/* Section Gauche : Logo et Titre */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Toggle menu"
        >
          <Bars3Icon className="h-6 w-6" />
        </button>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-500 font-extrabold text-white shadow-md">
          GIMAC
        </div>
        <h1 className="hidden bg-gradient-to-br from-blue-700 to-indigo-500 bg-clip-text text-2xl font-extrabold text-transparent md:block">
          Orchestrateur de VPNs
        </h1>
      </div>

      {/* Section Centrale : Contrôles */}
      <div className="flex items-center gap-5">
        <div className="relative">
          {/* CORRIGÉ : L'icône change de couleur en mode sombre */}
          <MagnifyingGlassIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher des tunnels..."
            // CORRIGÉ : Classes améliorées pour le champ de recherche
            className="w-48 rounded-xl border-2 border-slate-200 bg-white py-2 pl-11 pr-4 text-slate-800 transition placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:w-72 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:border-blue-500"
          />
        </div>
        <button
          onClick={onThemeToggle}
          // CORRIGÉ : Classes améliorées pour le bouton de thème
          className="rounded-xl border-2 border-slate-200 bg-white p-2 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <SunIcon className="h-5 w-5 text-slate-300" />
          ) : (
            <MoonIcon className="h-5 w-5 text-slate-700" />
          )}
        </button>
      </div>

      {/* Section Droite : Utilisateur */}
      <div className="flex items-center gap-4">
        {/* Affiche un placeholder "skeleton" pendant le chargement */}
        {isLoading ? (
          <>
            <div className="hidden h-5 w-28 animate-pulse rounded-md bg-slate-200 sm:block dark:bg-slate-700"></div>
            <div className="h-11 w-11 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700"></div>
          </>
        ) : (
          <>
            <span className="hidden font-semibold text-slate-700 sm:block dark:text-slate-300">
              {userName}
            </span>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-700 to-indigo-500 font-semibold text-white shadow-md">
              {userInitials}
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Topbar;