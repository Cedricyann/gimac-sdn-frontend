import React from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  change?: string; // Optionnel
  isPositive?: boolean; // Optionnel
  Icon: React.ElementType;
  colorClass: string;
  isLoading: boolean;
}

export const KpiCard = ({ title, value, change, isPositive, Icon, colorClass, isLoading }: KpiCardProps) => {
  if (isLoading) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-white/90 p-6 shadow-md backdrop-blur-lg dark:bg-slate-800/90 animate-pulse">
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-8"></div>
        <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
      </div>
    );
  }

  return (
    <div className="kpi-card relative overflow-hidden rounded-2xl bg-white/90 p-6 shadow-md backdrop-blur-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:bg-slate-800/90">
      <div className="kpi-header flex items-center justify-between">
        <span className="kpi-title text-sm font-semibold text-gray-500 dark:text-gray-400">{title}</span>
        <div className={`kpi-icon flex h-10 w-10 items-center justify-center rounded-xl ${colorClass}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      <p className="kpi-value mt-4 text-4xl font-extrabold text-gray-800 dark:text-gray-100">{value}</p>
      {change && (
        <p className={`kpi-change mt-2 text-xs font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {change}
        </p>
      )}
    </div>
  );
};