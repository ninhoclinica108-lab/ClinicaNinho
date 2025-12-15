import React from 'react';
import { AppProvider, useApp } from './store';
import { ParentDashboard } from './dashboards/ParentDashboard';
import { AdminDashboard } from './dashboards/AdminDashboard';
import { TherapistDashboard } from './dashboards/TherapistDashboard';
import { UserRole } from './types';
import { ShieldCheck, UserCircle, Stethoscope } from 'lucide-react';

const LoginScreen: React.FC = () => {
  const { login } = useApp();

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col items-center justify-center p-4 transition-colors">
      <div className="max-w-4xl w-full text-center mb-12">
        <h1 className="text-4xl font-extrabold text-teal-800 dark:text-teal-400 mb-4">TerapiaDoc</h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg">Sistema Integrado de Gestão Terapêutica</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        {/* Parent Card */}
        <button 
          onClick={() => login('PARENT')}
          className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl hover:shadow-2xl transition transform hover:-translate-y-1 group border border-gray-100 dark:border-slate-700"
        >
          <div className="w-20 h-20 bg-teal-100 dark:bg-teal-900/40 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-teal-200 dark:group-hover:bg-teal-800 transition">
            <UserCircle size={40} className="text-teal-700 dark:text-teal-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Área dos Pais</h2>
          <p className="text-gray-500 dark:text-gray-400">Solicite relatórios, cadastre pacientes e acompanhe o progresso.</p>
        </button>

        {/* Admin Card */}
        <button 
          onClick={() => login('ADMIN')}
          className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl hover:shadow-2xl transition transform hover:-translate-y-1 group border border-gray-100 dark:border-slate-700"
        >
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-slate-200 dark:group-hover:bg-slate-600 transition">
            <ShieldCheck size={40} className="text-slate-700 dark:text-slate-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Administrador</h2>
          <p className="text-gray-500 dark:text-gray-400">Gerencie solicitações, atribua terapeutas e monitore o sistema.</p>
        </button>

        {/* Therapist Card */}
        <button 
          onClick={() => login('THERAPIST')}
          className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl hover:shadow-2xl transition transform hover:-translate-y-1 group border border-gray-100 dark:border-slate-700"
        >
          <div className="w-20 h-20 bg-sky-100 dark:bg-sky-900/40 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-sky-200 dark:group-hover:bg-sky-800 transition">
            <Stethoscope size={40} className="text-sky-700 dark:text-sky-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Terapeuta</h2>
          <p className="text-gray-500 dark:text-gray-400">Escreva pareceres técnicos, assine digitalmente e envie relatórios.</p>
        </button>
      </div>
      
      <div className="mt-12 text-gray-400 dark:text-gray-600 text-sm">
        &copy; 2024 TerapiaDoc System. Demonstração de Conceito.
      </div>
    </div>
  );
};

const MainRouter: React.FC = () => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <LoginScreen />;
  }

  switch (currentUser.role) {
    case 'PARENT':
      return <ParentDashboard />;
    case 'ADMIN':
      return <AdminDashboard />;
    case 'THERAPIST':
      return <TherapistDashboard />;
    default:
      return <div>Erro: Perfil desconhecido</div>;
  }
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
};

export default App;