import React, { useState } from 'react';
import { useApp } from '../store';
import { Layout } from '../components/Layout';
import { formatDate, getStatusColor, getStatusLabel, generatePDF } from '../utils';
import { Search, UserCheck, FileCheck, Clock, Activity, ChevronRight, X, Upload, FileText, AlertTriangle } from 'lucide-react';
import { RequestStatus } from '../types';

export const AdminDashboard: React.FC = () => {
  const { requests, patients, users, assignTherapist, logs, approveAndUploadReport } = useApp();
  const [filter, setFilter] = useState('ALL');
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  
  // Upload State
  const [uploadFile, setUploadFile] = useState<string | null>(null);

  const therapists = users.filter(u => u.role === 'THERAPIST');

  const filteredRequests = requests.filter(req => {
    if (filter === 'ALL') return true;
    return req.status === filter;
  });

  const getPatientName = (id: string) => patients.find(p => p.id === id)?.name || 'Desconhecido';
  const getParentName = (id: string) => users.find(u => u.id === id)?.name || 'Desconhecido';
  const getTherapistName = (id?: string) => users.find(u => u.id === id)?.name || 'Não atribuído';

  // Modal logic
  const activeRequestData = requests.find(r => r.id === selectedRequest);
  const activePatient = activeRequestData ? patients.find(p => p.id === activeRequestData.patientId) : null;
  const activeTherapist = activeRequestData?.therapistId ? users.find(u => u.id === activeRequestData.therapistId) : null;

  const handleAssign = (therapistId: string) => {
    if (selectedRequest) {
      assignTherapist(selectedRequest, therapistId);
      setSelectedRequest(null);
    }
  };

  const handleDownloadDraft = () => {
    if (activeRequestData && activePatient && activeTherapist) {
        generatePDF(activeRequestData, activePatient, activeTherapist);
    }
  };

  const handleUploadAndApprove = () => {
    if (selectedRequest && uploadFile) {
      approveAndUploadReport(selectedRequest, uploadFile);
      setSelectedRequest(null);
      setUploadFile(null);
    } else {
      alert("Por favor, faça o upload do PDF final.");
    }
  };

  // Stats
  const stats = {
    pending: requests.filter(r => r.status === 'PENDING').length,
    review: requests.filter(r => r.status === 'REVIEW_PENDING').length,
    completed: requests.filter(r => r.status === 'COMPLETED').length,
  };

  return (
    <Layout title="Painel Administrativo">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
          <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-lg"><Clock size={24} /></div>
          <div><p className="text-gray-500 dark:text-gray-400 text-sm">Pendentes</p><p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pending}</p></div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
          <div className="p-3 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-lg"><AlertTriangle size={24} /></div>
          <div><p className="text-gray-500 dark:text-gray-400 text-sm">Em Revisão</p><p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.review}</p></div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
          <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg"><FileCheck size={24} /></div>
          <div><p className="text-gray-500 dark:text-gray-400 text-sm">Concluídos</p><p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completed}</p></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main List */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col transition-colors">
          <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Gerenciamento de Solicitações</h2>
            <div className="flex gap-2 text-sm bg-gray-50 dark:bg-slate-700/50 p-1 rounded-lg overflow-x-auto">
              {['ALL', 'PENDING', 'ASSIGNED', 'REVIEW_PENDING', 'COMPLETED'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-md transition whitespace-nowrap ${filter === f ? 'bg-white dark:bg-slate-600 shadow text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                >
                  {f === 'ALL' ? 'Todos' : getStatusLabel(f as RequestStatus)}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-slate-700/50 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Data</th>
                  <th className="px-6 py-3">Paciente</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Terapeuta</th>
                  <th className="px-6 py-3">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {filteredRequests.map(req => (
                  <tr key={req.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/30 transition">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{formatDate(req.requestDate).split(',')[0]}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{getPatientName(req.patientId)}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{getParentName(req.parentId)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(req.status)}`}>
                        {getStatusLabel(req.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{getTherapistName(req.therapistId)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button 
                        onClick={() => setSelectedRequest(req.id)}
                        className="p-1.5 text-secondary hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredRequests.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Nenhum registro encontrado.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Logs Sidebar */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col max-h-[600px] transition-colors">
          <div className="p-4 border-b border-gray-100 dark:border-slate-700">
            <h3 className="font-bold text-gray-800 dark:text-white">Logs do Sistema</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {logs.map(log => (
              <div key={log.id} className="flex gap-3 text-sm">
                <div className="w-1 bg-gray-200 dark:bg-slate-600 rounded-full shrink-0"></div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-200">{log.action}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">{log.details}</p>
                  <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-1">{new Date(log.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRequest && activeRequestData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl animate-in fade-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-700/50">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Detalhes da Solicitação</h3>
              <button onClick={() => { setSelectedRequest(null); setUploadFile(null); }} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold">Paciente</label>
                  <p className="text-gray-900 dark:text-gray-100">{activePatient?.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{activePatient?.therapyType}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold">Responsável</label>
                  <p className="text-gray-900 dark:text-gray-100">{getParentName(activeRequestData.parentId)}</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold">Observações dos Pais</label>
                <div className="bg-gray-50 dark:bg-slate-700/50 p-3 rounded-lg text-gray-700 dark:text-gray-300 text-sm mt-1 border border-gray-200 dark:border-slate-600">
                  {activeRequestData.parentNotes}
                </div>
              </div>

              {/* Status Specific Actions */}

              {/* 1. Pending Assignment */}
              {activeRequestData.status === 'PENDING' && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-3 flex items-center gap-2">
                    <UserCheck size={18} />
                    Encaminhar para Terapeuta
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {therapists.map(t => (
                      <button
                        key={t.id}
                        onClick={() => handleAssign(t.id)}
                        className="flex items-center gap-3 p-3 bg-white dark:bg-slate-700 border border-blue-200 dark:border-slate-600 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-md transition text-left"
                      >
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold">
                          {t.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white text-sm">{t.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{t.specialty}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Review Pending (Therapist sent it) */}
              {activeRequestData.status === 'REVIEW_PENDING' && (
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-xl border border-orange-100 dark:border-orange-800 space-y-4">
                   <div className="flex items-start gap-3">
                      <AlertTriangle className="text-orange-500 dark:text-orange-400 mt-1" size={20} />
                      <div>
                        <h4 className="font-bold text-orange-900 dark:text-orange-200">Aprovação Necessária</h4>
                        <p className="text-sm text-orange-700 dark:text-orange-300">O terapeuta finalizou o rascunho. Baixe o PDF gerado pelo sistema para revisar/editar externamente, depois faça o upload da versão final.</p>
                      </div>
                   </div>

                   <div className="flex flex-col gap-3 mt-2">
                      <button 
                        onClick={handleDownloadDraft}
                        className="w-full bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-slate-600"
                      >
                        <FileText size={16} />
                        Baixar Rascunho para Edição
                      </button>

                      <div className="border-t border-orange-200 dark:border-orange-800 pt-3">
                        <label className="block text-xs font-bold text-orange-800 dark:text-orange-300 uppercase mb-2">Upload do PDF Final</label>
                        <div className="flex items-center gap-2">
                           <label className="cursor-pointer bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                             <Upload size={16} />
                             Selecionar PDF
                             <input type="file" className="hidden" accept=".pdf" onChange={(e) => setUploadFile(e.target.files?.[0]?.name || null)} />
                           </label>
                           <span className="text-sm text-gray-600 dark:text-gray-400 truncate flex-1">{uploadFile || 'Nenhum arquivo'}</span>
                        </div>
                      </div>

                      <button 
                        onClick={handleUploadAndApprove}
                        disabled={!uploadFile}
                        className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm mt-2"
                      >
                        Aprovar e Enviar aos Pais
                      </button>
                   </div>
                </div>
              )}

              {/* 3. Completed */}
              {activeRequestData.status === 'COMPLETED' && (
                 <div className="flex flex-col items-end gap-2">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        Arquivo Final: <strong>{activeRequestData.finalPdfUrl || 'Relatorio.pdf'}</strong>
                    </div>
                    <button 
                      className="bg-gov hover:bg-blue-800 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                    >
                      <FileCheck size={18} />
                      Download Arquivo Final
                    </button>
                 </div>
              )}

              {['ASSIGNED', 'IN_PROGRESS'].includes(activeRequestData.status) && (
                 <div className="text-center py-4 bg-gray-50 dark:bg-slate-700/30 rounded-lg border border-dashed border-gray-300 dark:border-slate-600">
                    <p className="text-gray-500 dark:text-gray-400">Aguardando elaboração pelo terapeuta <strong>{getTherapistName(activeRequestData.therapistId)}</strong>.</p>
                 </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};