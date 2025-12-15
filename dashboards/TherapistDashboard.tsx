import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../store';
import { Layout } from '../components/Layout';
import { formatDate, getStatusColor, getStatusLabel } from '../utils';
import { Edit3, CheckCircle, Save, X, Calendar, Bold, Italic, List, Send } from 'lucide-react';

export const TherapistDashboard: React.FC = () => {
  const { currentUser, requests, patients, updateReportContent, submitForReview } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Rich Text State
  const editorRef = useRef<HTMLDivElement>(null);
  const [editorContent, setEditorContent] = useState('');

  const myRequests = requests.filter(r => r.therapistId === currentUser?.id);
  const pendingRequests = myRequests.filter(r => r.status !== 'COMPLETED' && r.status !== 'REVIEW_PENDING');
  const inReviewRequests = myRequests.filter(r => r.status === 'REVIEW_PENDING');
  const completedRequests = myRequests.filter(r => r.status === 'COMPLETED');

  const handleOpenEditor = (reqId: string, currentContent: string = '') => {
    setEditingId(reqId);
    setEditorContent(currentContent);
  };

  // Sync contentEditable with state
  useEffect(() => {
    if (editingId && editorRef.current) {
        editorRef.current.innerHTML = editorContent;
    }
  }, [editingId]);

  const execCmd = (command: string) => {
    document.execCommand(command, false, '');
    if (editorRef.current) setEditorContent(editorRef.current.innerHTML);
  };

  const handleInput = () => {
    if (editorRef.current) setEditorContent(editorRef.current.innerHTML);
  };

  const handleSave = () => {
    if (editingId) {
      updateReportContent(editingId, editorContent);
      alert("Rascunho salvo!");
    }
  };

  const handleSubmitForReview = () => {
    if (editingId && editorRef.current && editorRef.current.innerText.trim().length > 20) {
      if (confirm('Enviar relatório para revisão do Administrativo? Você não poderá mais editá-lo após o envio.')) {
        updateReportContent(editingId, editorContent);
        submitForReview(editingId);
        setEditingId(null);
      }
    } else {
      alert("O relatório parece muito curto. Por favor, escreva um parecer técnico completo.");
    }
  };

  return (
    <Layout title="Área do Terapeuta">
      
      {/* Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Active Tasks */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <span className="w-2 h-6 bg-accent rounded-full"></span>
            Solicitações Pendentes
          </h2>
          
          {pendingRequests.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 p-8 rounded-xl border border-gray-100 dark:border-slate-700 text-center text-gray-400">
              <CheckCircle size={48} className="mx-auto mb-2 opacity-20" />
              <p>Nenhuma tarefa pendente de edição.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map(req => {
                const patient = patients.find(p => p.id === req.patientId);
                return (
                  <div key={req.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-gray-800 dark:text-white text-lg">{patient?.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{patient?.therapyType}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(req.status)}`}>
                        {getStatusLabel(req.status)}
                      </span>
                    </div>
                    
                    <div className="bg-gray-50 dark:bg-slate-700/50 p-3 rounded-lg text-sm text-gray-600 dark:text-gray-300 mb-4 border border-gray-100 dark:border-slate-600">
                      <span className="font-semibold text-gray-800 dark:text-gray-200 block text-xs uppercase mb-1">Pedido:</span>
                      "{req.parentNotes}"
                    </div>

                    <div className="flex justify-between items-center text-sm text-gray-400 mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        {formatDate(req.requestDate).split(' ')[0]}
                      </div>
                    </div>

                    <button 
                      onClick={() => handleOpenEditor(req.id, req.reportContent)}
                      className="w-full py-2 bg-secondary text-white rounded-lg hover:bg-sky-600 transition flex items-center justify-center gap-2 font-medium"
                    >
                      <Edit3 size={16} />
                      {req.reportContent ? 'Continuar Editando' : 'Iniciar Relatório'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {inReviewRequests.length > 0 && (
             <div className="mt-8">
                <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Aguardando Aprovação</h3>
                <div className="space-y-3 opacity-75">
                  {inReviewRequests.map(req => {
                     const patient = patients.find(p => p.id === req.patientId);
                     return (
                      <div key={req.id} className="bg-white dark:bg-slate-800 border border-orange-200 dark:border-orange-800 p-4 rounded-lg flex justify-between items-center">
                         <div>
                            <p className="font-medium text-gray-800 dark:text-white">{patient?.name}</p>
                            <p className="text-xs text-orange-600 dark:text-orange-400">Enviado para Admin</p>
                         </div>
                         <div className="text-orange-400"><Send size={18} /></div>
                      </div>
                     )
                  })}
                </div>
             </div>
          )}
        </div>

        {/* Completed History */}
        <div>
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2 mb-6">
            <span className="w-2 h-6 bg-green-500 rounded-full"></span>
            Histórico Concluído
          </h2>
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
             {completedRequests.length === 0 ? (
               <div className="p-6 text-center text-gray-400 text-sm">Nenhum relatório finalizado.</div>
             ) : (
               <div className="divide-y divide-gray-100 dark:divide-slate-700">
                 {completedRequests.map(req => {
                   const patient = patients.find(p => p.id === req.patientId);
                   return (
                     <div key={req.id} className="p-4 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-slate-700/50">
                       <div>
                         <p className="font-medium text-gray-900 dark:text-white">{patient?.name}</p>
                         <p className="text-xs text-gray-500 dark:text-gray-400">Publicado em {formatDate(req.completedDate || '')}</p>
                       </div>
                       <div className="text-green-600 dark:text-green-400"><CheckCircle size={18} /></div>
                     </div>
                   )
                 })}
               </div>
             )}
          </div>
        </div>
      </div>

      {/* Rich Text Editor Modal */}
      {editingId && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 w-full max-w-4xl h-[85vh] rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-700/50 rounded-t-2xl">
              <div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">Editor de Relatório</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Paciente: {patients.find(p => p.id === requests.find(r => r.id === editingId)?.patientId)?.name}
                </p>
              </div>
              <button onClick={() => setEditingId(null)} className="p-2 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-full text-gray-500 dark:text-gray-400 transition">
                <X size={24} />
              </button>
            </div>

            {/* Toolbar */}
            <div className="px-6 py-2 bg-gray-50 dark:bg-slate-700 border-b border-gray-200 dark:border-slate-600 flex gap-2">
                <button onClick={() => execCmd('bold')} className="p-2 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-gray-700 dark:text-gray-200" title="Negrito"><Bold size={18}/></button>
                <button onClick={() => execCmd('italic')} className="p-2 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-gray-700 dark:text-gray-200" title="Itálico"><Italic size={18}/></button>
                <div className="w-px bg-gray-300 dark:bg-slate-600 mx-1 h-6 self-center"></div>
                <button onClick={() => execCmd('insertUnorderedList')} className="p-2 hover:bg-gray-200 dark:hover:bg-slate-600 rounded text-gray-700 dark:text-gray-200" title="Lista"><List size={18}/></button>
            </div>

            {/* Editor Area */}
            <div className="flex-1 p-6 bg-white dark:bg-slate-800 overflow-hidden flex flex-col">
               <div 
                  ref={editorRef}
                  contentEditable
                  onInput={handleInput}
                  className="flex-1 w-full p-4 border border-gray-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none overflow-y-auto text-gray-700 dark:text-gray-200 leading-relaxed text-lg"
                  style={{ minHeight: '300px' }}
               >
               </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-700/50 rounded-b-2xl flex justify-between items-center">
              <div className="text-sm text-gray-500 dark:text-gray-400 italic flex items-center gap-2">
                 <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                 Rascunho não salvo (clique em Salvar)
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={handleSave}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 font-medium flex items-center gap-2 shadow-sm"
                >
                  <Save size={18} />
                  Salvar Rascunho
                </button>
                <button 
                  onClick={handleSubmitForReview}
                  className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-teal-800 font-medium flex items-center gap-2 shadow-lg shadow-teal-900/20 transition transform active:scale-95"
                >
                  <Send size={16} />
                  Enviar para Administrativo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};