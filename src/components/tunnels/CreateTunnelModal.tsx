import { useState, useEffect } from 'react';
import { Member, SecurityPolicy } from '../../types/models';
import * as apiService from '../../services/apiServices';
import { InformationCircleIcon, MapPinIcon, ShieldCheckIcon, XMarkIcon, LinkIcon } from '@heroicons/react/24/outline';

interface CreateTunnelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateTunnelModal = ({ isOpen, onClose, onSuccess }: CreateTunnelModalProps) => {
  const [nom, setNom] = useState('');
  const [srcMemberId, setSrcMemberId] = useState<number | ''>('');
  const [dstMemberId, setDstMemberId] = useState<number | ''>('');
  const [policyId, setPolicyId] = useState<number | ''>('');
  const [members, setMembers] = useState<Member[]>([]);
  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const fetchData = async () => {
        setIsLoading(true);
        try {
          const membersResponse = await apiService.getMembers();
          setMembers(membersResponse.data);
          const policiesResponse = await apiService.getPolicies();
          setPolicies(policiesResponse.data);
        } catch (err) {
          setError("Erreur lors de la récupération des données.");
        }
        setIsLoading(false);
      };
      fetchData();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom || !srcMemberId || !dstMemberId) {
      setError("Les champs obligatoires doivent être remplis.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await apiService.createTunnel({ nom, src_member_id: srcMemberId, dst_member_id: dstMemberId, policy_id: policyId === '' ? null : policyId });
      onSuccess();
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.error || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setNom('');
    setSrcMemberId('');
    setDstMemberId('');
    setPolicyId('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-slate-800">
        <button onClick={handleClose} className="absolute top-6 right-6 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700">
          <XMarkIcon className="h-6 w-6" />
        </button>
        <div className="border-b border-slate-200 bg-slate-50/50 p-8 dark:border-slate-700/80 dark:bg-slate-900/50">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
            <LinkIcon className="h-7 w-7 text-blue-600 dark:text-blue-500" />
            Créer un nouveau tunnel
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Configurez les paramètres de votre nouveau tunnel VPN.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="max-h-[calc(80vh-200px)] overflow-y-auto p-8">
            {/* Sections du formulaire */}
            <div className="mb-8">
                <h3 className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                    <InformationCircleIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                    Informations Générales
                </h3>
                <label htmlFor="tunnelName" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Nom du Tunnel <span className="text-red-500">*</span></label>
                <input type="text" id="tunnelName" value={nom} onChange={(e) => setNom(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required />
            </div>
            <div className="mb-8">
                <h3 className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                    <MapPinIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                    Points de Terminaison
                </h3>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                        <label htmlFor="srcMember" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Membre Source <span className="text-red-500">*</span></label>
                        <select id="srcMember" value={srcMemberId} onChange={(e) => setSrcMemberId(Number(e.target.value))} className="w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required>
                            <option value="" disabled>Sélectionner...</option>
                            {members.map(member => <option key={member.id} value={member.id}>{member.nom} ({member.ip_simulee})</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="dstMember" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Membre Destination <span className="text-red-500">*</span></label>
                        <select id="dstMember" value={dstMemberId} onChange={(e) => setDstMemberId(Number(e.target.value))} className="w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required>
                            <option value="" disabled>Sélectionner...</option>
                            {members.map(member => <option key={member.id} value={member.id}>{member.nom} ({member.ip_simulee})</option>)}
                        </select>
                    </div>
                </div>
            </div>
            <div>
                <h3 className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                    <ShieldCheckIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                    Sécurité (Optionnel)
                </h3>
                <label htmlFor="securityPolicy" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Politique de Sécurité</label>
                <select id="securityPolicy" value={policyId} onChange={(e) => setPolicyId(Number(e.target.value))} className="w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <option value="">Aucune</option>
                    {policies.map(policy => <option key={policy.id} value={policy.id}>{policy.nom}</option>)}
                </select>
            </div>
            {error && <p className="mt-4 text-center text-sm text-red-500">{error}</p>}
          </div>
          <div className="flex justify-end gap-4 border-t border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700/80 dark:bg-slate-900/50">
            <button type="button" onClick={handleClose} className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">Annuler</button>
            <button type="submit" disabled={isLoading} className="rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50">
              {isLoading ? 'Création...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTunnelModal;