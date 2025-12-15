import React from 'react';
import { useApp } from '../store';
import { LogOut, Bell, User as UserIcon, Moon, Sun } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const { currentUser, logout, notifications, markNotificationRead, theme, toggleTheme } = useApp();
  const [showNotifs, setShowNotifs] = React.useState(false);

  const myNotifs = notifications.filter(n => n.userId === currentUser?.id);
  const unreadCount = myNotifs.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col transition-colors duration-200">
      {/* Top Bar */}
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 dark:bg-primary/20 p-2 rounded-lg">
               <svg className="w-6 h-6 text-primary dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
               </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-none">TerapiaDoc</h1>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium tracking-wide uppercase">{title}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700 rounded-full transition-colors"
              title={theme === 'dark' ? 'Mudar para Claro' : 'Mudar para Escuro'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifs(!showNotifs)}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700 rounded-full relative transition-colors"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-800"></span>
                )}
              </button>
              
              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700 py-2 animate-in fade-in slide-in-from-top-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Notificações</h3>
                    <span className="text-xs text-gray-400">{unreadCount} novas</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {myNotifs.length === 0 ? (
                      <div className="p-4 text-center text-sm text-gray-400">Nenhuma notificação</div>
                    ) : (
                      myNotifs.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => markNotificationRead(n.id)}
                          className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer border-b border-gray-50 dark:border-slate-700 last:border-0 ${!n.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}
                        >
                          <p className="text-sm text-gray-800 dark:text-gray-200">{n.message}</p>
                          <span className="text-xs text-gray-400 mt-1 block">{new Date(n.timestamp).toLocaleTimeString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-slate-700">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{currentUser?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{currentUser?.role}</p>
              </div>
              <div className="w-9 h-9 bg-primary/10 dark:bg-primary/30 rounded-full flex items-center justify-center text-primary dark:text-teal-400">
                <UserIcon size={18} />
              </div>
              <button 
                onClick={logout}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-full transition-colors ml-1"
                title="Sair"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>
    </div>
  );
};