import { useState, useEffect } from 'react';
import { 
    Squares2X2Icon, LinkIcon, ShieldCheckIcon, UsersIcon, 
    Bars3Icon, MagnifyingGlassIcon, MoonIcon, SunIcon, ChartBarIcon, BellAlertIcon 
} from "@heroicons/react/24/outline";
import TunnelList from './tunnels/tunnelList.tsx';
import PolicyList from './policies/PolicyList';

// --- Types ---
interface NavItem {
  name: string;
  icon: React.ElementType;
}
interface KpiCardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  Icon: React.ElementType;
  colorClass: string;
}

const navItems: NavItem[] = [
  { name: "Tableau de bord", icon: Squares2X2Icon },
  { name: "Tunnels", icon: LinkIcon },
  { name: "Politiques", icon: ShieldCheckIcon },
  { name: "Utilisateurs", icon: UsersIcon },
];

// --- Composants de Page ---
const KpiCard = ({ title, value, change, isPositive, Icon, colorClass }: KpiCardProps) => (
  <div className={`relative overflow-hidden rounded-2xl bg-white/90 p-6 shadow-md backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-slate-800/90`}>
      <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">{title}</span>
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colorClass}`}>
              <Icon className="h-6 w-6" />
          </div>
      </div>
      <p className="mt-4 text-4xl font-extrabold text-gray-800 dark:text-gray-100">{value}</p>
      <p className={`mt-2 text-xs font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>{change}</p>
  </div>
);
const DashboardPage = () => (
  <div>
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
      <KpiCard title="Tunnels Actifs" value="24" change="+3 depuis hier" isPositive={true} Icon={LinkIcon} colorClass="bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400" />
      <KpiCard title="Trafic Agrégé" value="2.4 Gbps" change="+12% depuis hier" isPositive={true} Icon={ChartBarIcon} colorClass="bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400" />
      <KpiCard title="Politiques Appliquées" value="12" change="Aucun changement" isPositive={true} Icon={ShieldCheckIcon} colorClass="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/50 dark:text-yellow-400" />
      <KpiCard title="Alertes Actives" value="3" change="+1 depuis hier" isPositive={false} Icon={BellAlertIcon} colorClass="bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400" />
    </div>
  </div>
);
// Les placeholders pour les autres pages
const PoliciesPage = () => <div><h1 className="text-3xl font-bold">Politiques de Sécurité</h1></div>;
const UsersPage = () => <div><h1 className="text-3xl font-bold">Gestion des Utilisateurs</h1></div>;

const pageComponents: { [key: string]: React.ComponentType } = {
  "Tableau de bord": DashboardPage, 
  "Tunnels": TunnelList,
  "Politiques": PolicyList, 
  "Utilisateurs": UsersPage,
};

const Navbar = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [activeItem, setActiveItem] = useState("Tableau de bord");
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const ActivePageComponent = pageComponents[activeItem];

  return (
    <div className={`h-full bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200`}>
      {/* ===== TOPNAV ===== */}
      <nav className="fixed top-0 left-0 right-0 z-[1000] flex h-[70px] items-center justify-between border-b border-slate-200/80 bg-white/80 px-8 shadow-sm backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-800/80">
        <div className="flex items-center gap-4">
          <button onClick={toggleSidebar} className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-slate-200 dark:text-gray-300 dark:hover:bg-slate-700">
            <Bars3Icon className="h-6 w-6" />
          </button>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-500 font-extrabold text-white shadow-md">VO</div>
          <h1 className="hidden bg-gradient-to-br from-blue-600 to-indigo-500 bg-clip-text text-2xl font-extrabold text-transparent md:block">VPNs Orchestrator</h1>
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
          <span className="hidden font-semibold text-gray-700 sm:block dark:text-gray-300">Administrateur</span>
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-500 font-semibold text-white shadow-md">AD</div>
        </div>
      </nav>

      {/* ===== SIDEBAR ===== */}
      <aside className={`fixed left-0 top-0 z-[900] h-full w-72 transform border-r border-slate-200/80 bg-white/80 backdrop-blur-lg transition-transform duration-300 ease-in-out dark:border-slate-800/80 dark:bg-slate-800/80 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[70px] items-center border-b border-slate-200/80 px-8 dark:border-slate-800/80">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-500 font-extrabold text-white shadow-md">VO</div>
          <h1 className="ml-4 bg-gradient-to-br from-blue-600 to-indigo-500 bg-clip-text text-xl font-extrabold text-transparent">VPNs Orchestrator</h1>
        </div>
        <nav className="py-8">
          {navItems.map((item) => {
            const isActive = activeItem === item.name;
            return (
              <a href="#" key={item.name} onClick={() => setActiveItem(item.name)} className={`flex items-center gap-4 px-8 py-4 font-medium border-l-4 transition-all duration-300 ${isActive ? "bg-blue-500/10 text-blue-600 border-blue-600 font-semibold dark:text-blue-400" : "text-gray-500 border-transparent hover:bg-blue-500/5 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"}`}>
                <item.icon className="h-6 w-6" />
                <span>{item.name}</span>
              </a>
            );
          })}
        </nav>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className={`p-10 transition-all duration-300 ease-in-out pt-[110px] ${isSidebarOpen ? 'md:ml-72' : 'ml-0'}`}>
        {ActivePageComponent && <ActivePageComponent />}
      </main>
    </div>
  );
};

export default Navbar;