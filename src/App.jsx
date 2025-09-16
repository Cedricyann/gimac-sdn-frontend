import { useState, useEffect } from 'react';
import LoginPage from './components/pages/LoginPage';
import Navbar from './components/navbar'; // Assurez-vous que c'est le bon chemin
import * as apiService from './services/apiServices';


function App() {
  // Vérifie au chargement si un token existe déjà dans le localStorage
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('accessToken'));

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    apiService.logout(); // Supprime le token du localStorage
    setIsAuthenticated(false);
  };

  // Ajout d'un bouton de déconnexion au composant Navbar
  // C'est une façon simple de passer la fonction de déconnexion
  const AppNavbar = () => (
    <Navbar>
      <div className="absolute top-5 right-28">
         <button onClick={handleLogout} className="text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400">
            Déconnexion
          </button>
      </div>
    </Navbar>
  );

  return (
    <div>
      {isAuthenticated ? <AppNavbar /> : <LoginPage onLoginSuccess={handleLoginSuccess} />}
    </div>
  );
}

export default App;