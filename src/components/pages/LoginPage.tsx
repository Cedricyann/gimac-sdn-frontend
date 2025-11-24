import { useState } from 'react';
import * as apiService from '../../services/apiServices';
import { UserIcon, LockClosedIcon, ArrowRightOnRectangleIcon, EyeIcon, EyeSlashIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

const LoginPage = ({ onLoginSuccess }: LoginPageProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username || !password) {
      setError("Le nom d'utilisateur et le mot de passe sont requis.");
      return;
    }

    setIsLoading(true);
    try {
      await apiService.login({ username, password });
      onLoginSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-5 font-sans dark:bg-slate-900">
      <div className="w-full max-w-md animate-slideUp overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 shadow-2xl backdrop-blur-lg dark:border-slate-700/80 dark:bg-slate-800/80">
        {/* En-tête */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-700 to-indigo-500 p-10 text-center">
          <div className="relative z-10">
            <div className="mx-auto mb-5 flex h-20 w-21 animate-logoFloat items-center justify-center rounded-2xl border-2 border-white/20 bg-white/20 text-4xl font-black text-white shadow-xl backdrop-blur-md">GIMAC</div>
            <h1 className="text-3xl font-bold text-white">Gestionnaire de VPNs</h1>
            <p className="text-white/90">Plateforme de gestion centralisée</p>
          </div>
        </div>

        {/* Formulaire */}
        <div className="p-10">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Bienvenue</h2>
            <p className="text-slate-500 dark:text-slate-400">Connectez-vous à votre espace</p>
          </div>

          {error && (
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm font-medium text-red-500">
              <ExclamationCircleIcon className="h-5 w-5" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            {/* Champ Nom d'utilisateur */}
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nom d'utilisateur"
                className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-4 pl-12 font-medium text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:placeholder:text-slate-500"
              />
            </div>
            {/* Champ Mot de passe */}
            <div className="relative">
              <LockClosedIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type={passwordVisible ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe"
                className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-4 pl-12 font-medium text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:placeholder:text-slate-500"
              />
              <button type="button" onClick={() => setPasswordVisible(!passwordVisible)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-500">
                {passwordVisible ? <EyeSlashIcon className="h-5 w-5"/> : <EyeIcon className="h-5 w-5"/>}
              </button>
            </div>
            
            <button type="submit" disabled={isLoading} className="flex w-full items-center justify-center gap-3 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 p-4 text-base font-semibold text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70">
              {isLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
              ) : (
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
              )}
              <span>{isLoading ? "Connexion..." : "Se connecter"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;