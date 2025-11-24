// navbar.tsx

import { useState, useEffect } from 'react';
import { 
    Squares2X2Icon, LinkIcon, ShieldCheckIcon, UsersIcon, 
    Bars3Icon, MagnifyingGlassIcon, MoonIcon, SunIcon,
    Cog6ToothIcon, 
    ArrowLeftOnRectangleIcon,
    UserGroupIcon,
    ClipboardDocumentListIcon
} from "@heroicons/react/24/outline";
import { isAxiosError } from 'axios';

// --- Imports des composants de page ---
import { DashboardPage } from './dashboard/DashboardPage'; // ✅ C'est le seul 'DashboardPage' qui doit exister
import { AuditLogList } from './AuditLogs/AuditLogList'
import TunnelList from './tunnels/tunnelList';
import PolicyList from './policies/PolicyList';
import SettingsPage from './SettingsPage';
import { User } from '../types/models'; // (Importez le type User)
import { getProfile, logout } from '../services/apiServices';
import { UserManagement } from './UserManagement/UserManagement';
import MemberList from './members/MemberList';

// --- Types ---
interface NavItem {
  name: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { name: "Tableau de bord", icon: Squares2X2Icon },
  { name: "Membres", icon: UserGroupIcon },
  { name: "Tunnels", icon: LinkIcon },
  { name: "Politiques", icon: ShieldCheckIcon },
  { name: "Utilisateurs", icon: UsersIcon },
  { name: "Logs", icon: ClipboardDocumentListIcon },
  { name: "Paramètres", icon: Cog6ToothIcon },
];

// ✅ SUPPRIMÉ: Les définitions locales de KpiCard et DashboardPage ont été retirées d'ici.

// --- Mappage des Composants de Page ---
const pageComponents: { [key: string]: React.ComponentType } = {
  "Tableau de bord": DashboardPage, 
  "Membres": MemberList,
  "Tunnels": TunnelList,
  "Politiques": PolicyList, 
  "Utilisateurs": UserManagement,
  "Logs": AuditLogList,
  "Paramètres": SettingsPage,
};

const Navbar = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [activeItem, setActiveItem] = useState("Tableau de bord");
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isUserLoading, setUserLoading] = useState(true);

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await getProfile();
        setCurrentUser(response.data);
      } catch (err) {
        console.error("Erreur de chargement du profil:", err);
        // Si le token est invalide ou expiré (401, 403), on déconnecte
        if (isAxiosError(err) && (err.response?.status === 401 || err.response?.status === 403)) {
          handleLogout(); // Appelle votre fonction de déconnexion existante
        }
      } finally {
        setUserLoading(false);
      }
    };

    fetchUserProfile();
  }, []); // Le tableau vide signifie "exécuter une seule fois au montage"

  // useEffect existant pour le thème
  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  // ✅ NOUVEAU: Dérivation des variables d'affichage pour l'utilisateur
  let userName: string;
  let userInitials: string;

  if (isUserLoading) {
    userName = 'Chargement...';
    userInitials = '...';
  } else if (currentUser) {
    // Affiche le nom d'utilisateur. Vous pouvez changer pour `currentUser.role` si vous préférez.
    userName = currentUser.username; 
    userInitials = currentUser.username.substring(0, 2).toUpperCase();
  } else {
    userName = 'Non connecté';
    userInitials = '??';
  }

  const ActivePageComponent = pageComponents[activeItem];

  return (
    <div className={`h-screen bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200`}>
      {/* ===== TOPNAV ===== */}
      <nav className="fixed top-0 left-0 right-0 z-[1000] flex h-[70px] items-center justify-between border-b border-slate-200/80 bg-white/80 px-8 shadow-sm backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-800/80">
        <div className="flex items-center gap-4">
          <button onClick={toggleSidebar} className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-slate-200 dark:text-gray-300 dark:hover:bg-slate-700">
            <Bars3Icon className="h-6 w-6" />
          </button>
          <div className="flex h-13 w-13 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-500 font-extrabold text-white shadow-md">GIMAC</div>
          <h1 className="hidden bg-gradient-to-br from-blue-600 to-indigo-500 bg-clip-text text-2xl font-extrabold text-transparent md:block">Gestionnaire de VPNs</h1>
        </div>
        <div className="flex items-center gap-5">
          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Rechercher..." className="w-72 rounded-xl border-2 border-slate-200 bg-white py-2 pl-11 pr-4 text-gray-800 transition placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-gray-200 dark:placeholder:text-slate-500" />
          </div>
          <button onClick={toggleTheme} className="rounded-xl border-2 border-slate-200 bg-white p-2 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-700">
            {theme === 'dark' ? <SunIcon className="h-5 w-5 text-yellow-400" /> : <MoonIcon className="h-5 w-5 text-slate-700" />}
          </button>
        </div>
        <div className="flex items-center gap-4">
          {isUserLoading ? (
            <>
              {/* Squelette pour le nom */}
              <div className="hidden h-5 w-28 animate-pulse rounded-md bg-slate-200 sm:block dark:bg-slate-700"></div>
              {/* Squelette pour l'avatar */}
              <div className="h-11 w-11 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700"></div>
            </>
          ) : (
            <>
              <span className="hidden font-semibold text-gray-700 sm:block dark:text-gray-300">
                {userName}
              </span>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-500 font-semibold text-white shadow-md">
                {userInitials}
              </div>
            </>
          )}
        </div>
      </nav>

      {/* ===== SIDEBAR ===== */}
      <aside className={`fixed left-0 top-0 z-[900] flex h-full w-72 transform flex-col border-r border-slate-200/80 bg-white/80 backdrop-blur-lg transition-transform duration-300 ease-in-out dark:border-slate-800/80 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[70px] items-center border-b border-slate-200/80 px-8 dark:border-slate-800/80">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-500 font-extrabold text-white shadow-md">VO</div>
          <h1 className="ml-4 bg-gradient-to-br from-blue-600 to-indigo-500 bg-clip-text text-xl font-extrabold text-transparent">VPNs Orchestrator</h1>
        </div>

        <nav className="flex-grow py-8">
          {navItems.map((item) => {
            const isActive = activeItem === item.name;
            return (
              <a href="#" key={item.name} onClick={() => setActiveItem(item.name)} className={`flex items-center gap-4 border-l-4 px-8 py-4 font-medium transition-all duration-300 ${isActive ? "border-blue-600 bg-blue-500/10 font-semibold text-blue-600 dark:text-blue-400" : "border-transparent text-gray-500 hover:bg-blue-500/5 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"}`}>
                <item.icon className="h-6 w-6" />
                <span>{item.name}</span>
              </a>
            );
          })}
        </nav>
        
        <div className="border-t border-slate-200/80 p-4 dark:border-slate-800/80">
            <button 
                onClick={handleLogout} 
                className="flex w-full items-center gap-4 rounded-md border-l-4 border-transparent px-4 py-3 font-medium text-gray-500 transition-all duration-300 hover:bg-red-500/10 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
            >
                <ArrowLeftOnRectangleIcon className="h-6 w-6" />
                <span>Déconnexion</span>
            </button>
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className={`p-10 pt-[110px] transition-all duration-300 ease-in-out ${isSidebarOpen ? 'md:ml-72' : 'ml-0'}`}>
        {ActivePageComponent && <ActivePageComponent />}
      </main>
    </div>
  );
};

export default Navbar;
