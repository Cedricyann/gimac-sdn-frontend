import { useState, useEffect } from 'react';
import { VpnTunnel, SecurityPolicy } from '../../types/models';
import { isAxiosError } from 'axios';
import * as apiService from '../../services/apiServices';
import { XMarkIcon, PencilSquareIcon, InformationCircleIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

interface EditTunnelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  tunnel: VpnTunnel | null;
  onAuthError: () => void;
}

const EditTunnelModal = ({ isOpen, onClose, onSuccess, tunnel, onAuthError }: EditTunnelModalProps) => {
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState<string | null>('');
  const [policyId, setPolicyId] = useState<number | null | ''>('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('INACTIVE');
  const [protocol, setProtocol] = useState('ANY');
  const [sourcePort, setSourcePort] = useState<number | null | ''>('');
  const [destPort, setDestPort] = useState<number | null | ''>('');

  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tunnel) {
      setNom(tunnel.nom);
      setDescription(tunnel.description);
      setStatus(tunnel.status === 'PENDING' ? 'INACTIVE' : tunnel.status);
      setPolicyId(tunnel.policy_id);
      setProtocol(tunnel.protocol || 'ANY');
      setSourcePort(tunnel.sourcePort);
      setDestPort(tunnel.destPort);
    }
    
    // ✅ CORRECTION APPLIQUÉE ICI
    if (isOpen) {
      // On demande toutes les politiques pour le dropdown en mettant une limite très haute
      apiService.getPolicies(1, 9999) // Demande la première page avec jusqu'à 9999 éléments
        .then(response => {
          // On extrait le tableau 'items' de la réponse paginée
          setPolicies(response.data.items); 
        })
        .catch(() => setError("Erreur lors de la récupération des politiques."));
    }
  }, [tunnel, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tunnel) return;

    setIsLoading(true);
    setError(null);

    try {
      const tunnelDetails = {
        nom,
        description,
        protocol,
        sourcePort: sourcePort === '' ? null : Number(sourcePort),
        destPort: destPort === '' ? null : Number(destPort),
        policy_id: policyId === '' ? null : Number(policyId),
      };
      await apiService.updateTunnel(tunnel.id, tunnelDetails);

      if (status !== tunnel.status) {
        await apiService.updateTunnelStatus(tunnel.id, status);
      }
      
      onSuccess();
      handleClose();
    } catch (err: any) {
      if (isAxiosError(err) && err.response?.status === 403) {
        setError(null); // Ne pas afficher l'erreur dans ce modal
        handleClose(); // Fermer ce modal
        onAuthError(); // Appeler le parent pour ouvrir le modal d'erreur
      } else {
        setError(err.response?.data?.error || "Une erreur est survenue lors de la modification.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  if (!isOpen || !tunnel) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-slate-800">
        <button onClick={handleClose} className="absolute top-6 right-6 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700">
          <XMarkIcon className="h-6 w-6" />
        </button>

        <div className="border-b border-slate-200 bg-slate-50/50 p-8 dark:border-slate-700/80 dark:bg-slate-900/50">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
            <PencilSquareIcon className="h-7 w-7 text-green-600 dark:text-green-500" />
            Modifier le tunnel "{tunnel.nom}"
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Mettez à jour les paramètres de ce tunnel VPN.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[calc(80vh-200px)] overflow-y-auto p-8">
            {/* ... section Informations Générales ... */}
            <div className="form-section mb-8">
              <h3 className="section-title mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                <InformationCircleIcon className="section-icon h-6 w-6 text-blue-600 dark:text-blue-500" />
                Informations Générales
              </h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="form-group">
                  <label htmlFor="tunnelName" className="form-label required mb-2 block text-sm font-semibold">Nom du Tunnel</label>
                  <input type="text" id="tunnelName" value={nom} onChange={(e) => setNom(e.target.value)} className="form-input w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900" required />
                </div>
                 <div className="form-group">
                  <label htmlFor="description" className="form-label mb-2 block text-sm font-semibold">Description</label>
                  <input type="text" id="description" value={description ?? ''} onChange={(e) => setDescription(e.target.value)} className="form-input w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"/>
                </div>
              </div>
            </div>
            
            {/* Sécurité, Flux et Statut */}
            <div className="form-section">
              <h3 className="section-title mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                <ShieldCheckIcon className="section-icon h-6 w-6 text-blue-600 dark:text-blue-500" />
                Sécurité, Flux et Statut
              </h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="form-group">
                  <label htmlFor="securityPolicy" className="form-label mb-2 block text-sm font-semibold">Politique de Sécurité</label>
                  <select id="securityPolicy" value={policyId ?? ''} onChange={(e) => setPolicyId(e.target.value ? Number(e.target.value) : '')} className="form-select w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900">
                    <option value="">Aucune</option>
                    {policies.map(policy => <option key={policy.id} value={policy.id}>{policy.nom}</option>)}
                  </select>
                </div>
                      {/* ✅ AFFICHER LE TYPE ET LE VNI EN LECTURE SEULE */}
      <div className="form-group">
        <label className="form-label mb-2 block text-sm font-semibold">Type de Tunnel</label>
        <p className="form-input w-full rounded-lg border-2 border-slate-200 bg-slate-100 p-3 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">{tunnel.tunnel_type}</p>
      </div>
      
      {tunnel.tunnel_type === 'VXLAN' && (
        <div className="form-group">
          <label className="form-label mb-2 block text-sm font-semibold">VNI</label>
          <p className="form-input w-full rounded-lg border-2 border-slate-200 bg-slate-100 p-3 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">{tunnel.vni}</p>
        </div>
      )}

                <div className="form-group">
                  <label htmlFor="tunnelStatus" className="form-label mb-2 block text-sm font-semibold">Statut</label>
                  <select id="tunnelStatus" value={status} onChange={(e) => setStatus(e.target.value as any)} className="form-select w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900">
                    <option value="ACTIVE">Actif</option>
                    <option value="INACTIVE">Inactif</option>
                  </select>
                </div>
                 <div>
                    <label htmlFor="protocol" className="mb-2 block text-sm font-semibold">Protocole</label>
                    <select id="protocol" value={protocol} onChange={(e) => setProtocol(e.target.value)} className="w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900">
                        <option value="ANY">ANY</option>
                        <option value="TCP">TCP</option>
                        <option value="UDP">UDP</option>
                        <option value="ICMP">ICMP</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="sourcePort" className="mb-2 block text-sm font-semibold">Port Source</label>
                    <input type="number" id="sourcePort" value={sourcePort ?? ''} onChange={(e) => setSourcePort(e.target.value ? Number(e.target.value) : '')} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900" />
                </div>
                <div>
                    <label htmlFor="destPort" className="mb-2 block text-sm font-semibold">Port Destination</label>
                    <input type="number" id="destPort" value={destPort ?? ''} onChange={(e) => setDestPort(e.target.value ? Number(e.target.value) : '')} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900" />
                </div>
              </div>
            </div>
            {error && <p className="mt-4 text-center text-sm text-red-500">{error}</p>}
          </div>

          <div className="modal-actions flex justify-end gap-4 border-t border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700/80 dark:bg-slate-900/50">
            <button type="button" onClick={handleClose} className="btn-secondary rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">Annuler</button>
            <button type="submit" disabled={isLoading} className="btn-primary flex items-center gap-2 rounded-lg bg-gradient-to-br from-green-600 to-teal-500 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M2 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H9.5a1 1 0 0 0-1 1v7.293l2.646-2.647a.5.5 0 0 1 .708.708l-3.5 3.5a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L8.5 8.293V1a1 1 0 0 0-1-1H2z"/></svg>
              {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTunnelModal;