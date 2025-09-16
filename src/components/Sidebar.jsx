import { useState } from 'react';
import {
  Squares2X2Icon,
  LinkIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';

// Liste des items de navigation
const navItems = [
  { name: 'Tableau de bord', icon: Squares2X2Icon },
  { name: 'Tunnels', icon: LinkIcon },
  { name: 'Politiques', icon: ShieldCheckIcon },
  { name: 'Utilisateurs', icon: UsersIcon },
];

const Sidebar = () => {
  const [activeItem, setActiveItem] = useState('Tableau de bord');

  return (
    <aside className="fixed left-0 top-[70px] h-[calc(100vh-70px)] w-64 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-r border-slate-200 dark:border-slate-800 shadow-sm z-50">
      <nav className="py-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.name;

          return (
            <button
              key={item.name}
              onClick={() => setActiveItem(item.name)}
              aria-current={isActive ? 'page' : undefined}
              className={`
                flex items-center gap-3 px-6 py-3 w-full text-sm text-slate-600 dark:text-slate-400 font-medium
                border-l-4 transition-all duration-200 ease-in-out
                ${
                  isActive
                    ? 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-600 dark:border-blue-500 font-semibold'
                    : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 hover:translate-x-1'
                }
              `}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{item.name}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
