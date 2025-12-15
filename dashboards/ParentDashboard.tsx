import React, { useState } from 'react';
import { useApp } from '../store';
import { Layout } from '../components/Layout';
import { Patient, ReportRequest } from '../types';
import { formatDate, getStatusColor, getStatusLabel, generatePDF, calculateAge } from '../utils';
import { Plus, FileText, Download, AlertCircle, Calendar, Upload, FilePlus, Info } from 'lucide-react';

export const ParentDashboard: React.FC = () => {
  const { currentUser, patients, requests, addPatient, createRequest, users } = useApp();
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [showNewRequest, setShowNewRequest] = useState(false);

  // Form States - Patient
  const [newPatient, setNewPatient] = useState<{name: string, birthDate: string, therapyType: string, notes: string, shift: 'Manhã' | 'Tarde' | 'Integral'}>({ 
    name: '', birthDate: '', therapyType: '', notes: '', shift: 'Manhã' 
  });

  // Form States - Request
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [requestType, setRequestType] = useState<'' | 'RELATORIOS' | 'DECLARACOES' | 'FALTA' | 'LAUDO' | 'DESLIGAMENTO'>('');
  
  // Dynamic fields
  const [relatorioFinalidade, setRelatorioFinalidade] = useState<'CONSULTA' | 'OUTROS' | ''>('');
  const [consultaDate, setConsultaDate] = useState('');
  const [outrosText, setOutrosText] = useState('');
  const [especialidade, setEspecialidade] = useState('');
  
  const [declaracaoObs, setDeclaracaoObs] = useState('');
  
  const [faltaDataIni, setFaltaDataIni] = useState('');
  const [faltaDataFim, setFaltaDataFim] = useState('');
  const [faltaMotivo, setFaltaMotivo] = useState('');
  const [faltaArquivo, setFaltaArquivo] = useState<string | null>(null);

  const [laudoArquivo, setLaudoArquivo] = useState<string | null>(null);

  const [desligamentoMotivo, setDesligamentoMotivo] = useState('');

  const myPatients = patients.filter(p => p.parentId === currentUser?.id);
  const myRequests = requests.filter(r => r.parentId === currentUser?.id);
  const selectedPatientData = patients.find(p => p.id === selectedPatientId);

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    addPatient(newPatient);
    setShowNewPatient(false);
    setNewPatient({ name: '', birthDate: '', therapyType: '', notes: '', shift: 'Manhã' });
  };

  const resetRequestForm = () => {
    setSelectedPatientId('');
    setRequestType('');
    setRelatorioFinalidade('');
    setConsultaDate('');
    setOutrosText('');
    setEspecialidade('');
    setDeclaracaoObs('');
    setFaltaDataIni('');
    setFaltaDataFim('');
    setFaltaMotivo('');
    setFaltaArquivo(null);
    setLaudoArquivo(null);
    setDesligamentoMotivo('');
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    
    let constructedNotes = `TIPO: ${requestType}`;

    if (requestType === 'RELATORIOS') {
      constructedNotes += ` | FINALIDADE: ${relatorioFinalidade === 'CONSULTA' ? `Consulta Médica` : 'Outros'}`;
      if (relatorioFinalidade === 'CONSULTA' && consultaDate) constructedNotes += ` (${formatDate(consultaDate).split(' ')[0]})`;
      if (relatorioFinalidade === 'OUTROS') constructedNotes += ` - Detalhes: ${outrosText}`;
      if (especialidade) constructedNotes += ` | ESPECIALIDADE: ${especialidade}`;
    } else if (requestType === 'DECLARACOES') {
      constructedNotes += ` | OBS: ${declaracaoObs}`;
    } else if (requestType === 'FALTA') {
      constructedNotes += ` | AFASTAMENTO: ${formatDate(faltaDataIni).split(' ')[0]} até ${formatDate(faltaDataFim).split(' ')[0]}`;
      constructedNotes += ` | MOTIVO: ${faltaMotivo}`;
      if (faltaArquivo) constructedNotes += ` | [ARQUIVO ANEXADO: ${faltaArquivo}]`;
    } else if (requestType === 'LAUDO') {
      if (laudoArquivo) constructedNotes += ` | [NOVO LAUDO ANEXADO: ${laudoArquivo}]`;
    } else if (requestType === 'DESLIGAMENTO') {
      constructedNotes += ` | MOTIVO: ${desligamentoMotivo}`;
    }

    createRequest(selectedPatientId, constructedNotes);
    setShowNewRequest(false);
    resetRequestForm();
  };

  const downloadReport = (request: ReportRequest) => {
    const patient = patients.find(p => p.id === request.patientId);
    const therapist = users.find(u => u.id === request.therapistId);
    if (patient && therapist) {
      generatePDF(request, patient, therapist);
    }
  };

  return (
    <Layout title="Área dos Pais">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Patients */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 transition-colors">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Meus Filhos</h2>
              <button 
                onClick={() => setShowNewPatient(true)}
                className="p-2 bg-primary/10 dark:bg-primary/20 text-primary dark:text-teal-400 hover:bg-primary/20 dark:hover:bg-primary/30 rounded-full transition"
              >
                <Plus size={20} />
              </button>
            </div>

            {myPatients.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Nenhum paciente cadastrado.</p>
            ) : (
              <div className="space-y-3">
                {myPatients.map(p => (
                  <div key={p.id} className="p-3 border border-gray-100 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700/50 flex items-start gap-3">
                    <div className="w-10 h-10 bg-white dark:bg-slate-600 rounded-full flex items-center justify-center text-lg shadow-sm">
                      👶
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-gray-200">{p.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{p.therapyType} • {p.shift}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setShowNewRequest(true)}
            className="w-full py-3 bg-primary text-white rounded-lg shadow-lg shadow-primary/30 hover:bg-teal-800 transition font-medium flex items-center justify-center gap-2"
          >
            <FileText size={18} />
            Solicitar Novo Relatório
          </button>
        </div>

        {/* Right Col: Requests History */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 min-h-[500px] transition-colors">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-6">Histórico de Relatórios</h2>
            
            {myRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <FileText size={48} className="mb-2 opacity-20" />
                <p>Nenhuma solicitação realizada ainda.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myRequests.map(req => {
                   const patient = patients.find(p => p.id === req.patientId);
                   return (
                    <div key={req.id} className="border border-gray-100 dark:border-slate-700 rounded-xl p-5 hover:shadow-md transition bg-white dark:bg-slate-700/30 group">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getStatusColor(req.status)}`}>
                              {getStatusLabel(req.status)}
                            </span>
                            <span className="text-xs text-gray-400">{formatDate(req.requestDate)}</span>
                          </div>
                          <h3 className="font-bold text-gray-800 dark:text-gray-200 text-lg">{patient?.name}</h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">{req.parentNotes}</p>
                        </div>
                        
                        {req.status === 'COMPLETED' ? (
                          <button 
                            onClick={() => downloadReport(req)}
                            className="flex items-center gap-2 px-4 py-2 bg-gov text-white text-sm font-medium rounded-lg hover:bg-blue-800 transition shadow-sm"
                          >
                            <Download size={16} />
                            Baixar PDF
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 text-gray-400 text-sm">
                            <AlertCircle size={16} />
                            <span>Aguardando</span>
                          </div>
                        )}
                      </div>
                    </div>
                   );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: New Patient */}
      {showNewPatient && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Cadastrar Paciente</h3>
            <form onSubmit={handleAddPatient} className="space-y-4">
              <input 
                required
                type="text" placeholder="Nome Completo" 
                className="w-full px-4 py-2 border dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                value={newPatient.name} onChange={e => setNewPatient({...newPatient, name: e.target.value})}
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  required
                  type="date" placeholder="Data Nascimento" 
                  className="w-full px-4 py-2 border dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  value={newPatient.birthDate} onChange={e => setNewPatient({...newPatient, birthDate: e.target.value})}
                />
                <select
                  required
                  className="w-full px-4 py-2 border dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  value={newPatient.shift} onChange={e => setNewPatient({...newPatient, shift: e.target.value as any})}
                >
                  <option value="Manhã">Manhã</option>
                  <option value="Tarde">Tarde</option>
                  <option value="Integral">Integral</option>
                </select>
              </div>
              <input 
                required
                type="text" placeholder="Tipo de Terapia (ex: Fonoaudiologia)" 
                className="w-full px-4 py-2 border dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                value={newPatient.therapyType} onChange={e => setNewPatient({...newPatient, therapyType: e.target.value})}
              />
              <textarea 
                placeholder="Observações / Diagnóstico prévio" 
                className="w-full px-4 py-2 border dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                rows={3}
                value={newPatient.notes} onChange={e => setNewPatient({...newPatient, notes: e.target.value})}
              />
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNewPatient(false)} className="flex-1 px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-teal-800">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: New Request */}
      {showNewRequest && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl p-6 animate-in fade-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">Solicitar Relatório</h3>
            <form onSubmit={handleCreateRequest} className="space-y-6">
              
              {/* 1. Select Patient */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Selecione o Paciente</label>
                <select 
                  required
                  className="w-full px-4 py-2 border dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  value={selectedPatientId} onChange={e => setSelectedPatientId(e.target.value)}
                >
                  <option value="">Selecione...</option>
                  {myPatients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>

                {selectedPatientData && (
                  <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 rounded-lg flex gap-4 text-sm text-blue-800 dark:text-blue-300">
                     <div><span className="font-bold">Nascimento:</span> {formatDate(selectedPatientData.birthDate).split(' ')[0]}</div>
                     <div><span className="font-bold">Idade:</span> {calculateAge(selectedPatientData.birthDate)} anos</div>
                     <div><span className="font-bold">Turno:</span> {selectedPatientData.shift}</div>
                  </div>
                )}
              </div>

              {selectedPatientId && (
                <>
                  <div className="border-t border-gray-100 dark:border-slate-700 pt-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 font-medium">Para que sua solicitação seja válida, selecione a operação que deseja abaixo:</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {[
                        { id: 'RELATORIOS', label: 'Relatórios' },
                        { id: 'DECLARACOES', label: 'Declarações' },
                        { id: 'FALTA', label: 'Falta Justificativa' },
                        { id: 'LAUDO', label: 'Atualização de Laudos' },
                        { id: 'DESLIGAMENTO', label: 'Desligamento / Suspensão' }
                      ].map(type => (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setRequestType(type.id as any)}
                          className={`px-3 py-2 text-sm rounded-lg border transition ${requestType === type.id ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-600'}`}
                        >
                          {type.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Dynamic Fields */}
                  <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg border border-gray-200 dark:border-slate-600">
                    
                    {/* RELATORIOS */}
                    {requestType === 'RELATORIOS' && (
                      <div className="space-y-4 animate-in fade-in">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Qual finalidade do relatório?</label>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300">
                              <input type="radio" name="finalidade" value="CONSULTA" onChange={() => setRelatorioFinalidade('CONSULTA')} />
                              Consulta Médica
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300">
                              <input type="radio" name="finalidade" value="OUTROS" onChange={() => setRelatorioFinalidade('OUTROS')} />
                              Outros
                            </label>
                          </div>
                        </div>

                        <div>
                           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Especialidade do relatório</label>
                           <input 
                              required
                              type="text" 
                              placeholder="Ex: Fonoaudiologia, Psicologia..."
                              className="w-full px-4 py-2 border dark:border-slate-500 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                              value={especialidade} onChange={e => setEspecialidade(e.target.value)}
                           />
                        </div>

                        {relatorioFinalidade === 'CONSULTA' && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data da Consulta (Opcional)</label>
                            <input 
                              type="date" 
                              className="w-full px-4 py-2 border dark:border-slate-500 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                              value={consultaDate} onChange={e => setConsultaDate(e.target.value)}
                            />
                          </div>
                        )}

                        {relatorioFinalidade === 'OUTROS' && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descreva o que deseja</label>
                            <textarea 
                              required
                              className="w-full px-4 py-2 border dark:border-slate-500 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                              rows={3}
                              value={outrosText} onChange={e => setOutrosText(e.target.value)}
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* DECLARACOES */}
                    {requestType === 'DECLARACOES' && (
                      <div className="animate-in fade-in">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observações da Declaração</label>
                        <textarea 
                          required
                          placeholder="Informe detalhes necessários para a declaração..."
                          className="w-full px-4 py-2 border dark:border-slate-500 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                          rows={3}
                          value={declaracaoObs} onChange={e => setDeclaracaoObs(e.target.value)}
                        />
                      </div>
                    )}

                    {/* FALTA JUSTIFICATIVA */}
                    {requestType === 'FALTA' && (
                      <div className="space-y-4 animate-in fade-in">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data do Afastamento</label>
                            <input 
                              required
                              type="date" 
                              className="w-full px-4 py-2 border dark:border-slate-500 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                              value={faltaDataIni} onChange={e => setFaltaDataIni(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data do Retorno</label>
                            <input 
                              required
                              type="date" 
                              className="w-full px-4 py-2 border dark:border-slate-500 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                              value={faltaDataFim} onChange={e => setFaltaDataFim(e.target.value)}
                            />
                          </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Motivo</label>
                            <textarea 
                              required
                              className="w-full px-4 py-2 border dark:border-slate-500 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                              rows={2}
                              value={faltaMotivo} onChange={e => setFaltaMotivo(e.target.value)}
                            />
                        </div>
                        <div>
                           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Upload de Declaração (Atestado)</label>
                           <div className="flex items-center gap-2">
                             <label className="cursor-pointer bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-500 hover:bg-gray-50 dark:hover:bg-slate-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 text-gray-700 dark:text-gray-200">
                               <Upload size={16} />
                               Escolher Arquivo
                               <input type="file" className="hidden" onChange={(e) => setFaltaArquivo(e.target.files?.[0]?.name || null)} />
                             </label>
                             <span className="text-sm text-gray-500 dark:text-gray-400">{faltaArquivo || 'Nenhum arquivo selecionado'}</span>
                           </div>
                        </div>
                      </div>
                    )}

                    {/* ATUALIZACAO LAUDO */}
                    {requestType === 'LAUDO' && (
                      <div className="animate-in fade-in">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Upload do Novo Laudo</label>
                           <div className="flex items-center gap-2 border-2 border-dashed border-gray-300 dark:border-slate-500 p-6 rounded-lg justify-center bg-white dark:bg-slate-700">
                             <label className="cursor-pointer flex flex-col items-center gap-2">
                               <FilePlus size={32} className="text-gray-400" />
                               <span className="text-sm font-medium text-primary hover:underline">Clique para selecionar o PDF</span>
                               <input required type="file" accept=".pdf,.jpg,.png" className="hidden" onChange={(e) => setLaudoArquivo(e.target.files?.[0]?.name || null)} />
                             </label>
                           </div>
                           <div className="text-center mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">{laudoArquivo}</div>
                      </div>
                    )}

                    {/* DESLIGAMENTO */}
                    {requestType === 'DESLIGAMENTO' && (
                      <div className="animate-in fade-in">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Motivo do Desligamento / Suspensão</label>
                        <textarea 
                          required
                          placeholder="Explique o motivo..."
                          className="w-full px-4 py-2 border dark:border-slate-500 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                          rows={4}
                          value={desligamentoMotivo} onChange={e => setDesligamentoMotivo(e.target.value)}
                        />
                      </div>
                    )}

                    {!requestType && (
                       <div className="text-center text-gray-400 py-4 flex flex-col items-center">
                          <Info size={32} className="mb-2 opacity-50" />
                          Selecione um tipo de operação acima para preencher os detalhes.
                       </div>
                    )}
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNewRequest(false)} className="flex-1 px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">Cancelar</button>
                <button 
                  type="submit" 
                  disabled={!requestType}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Enviar Solicitação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};