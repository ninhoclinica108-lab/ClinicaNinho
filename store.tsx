import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Patient, ReportRequest, LogEntry, Notification, UserRole } from './types';
import { playSound } from './utils';

// --- Mock Data ---
const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Ana Silva (Mãe)', email: 'ana@email.com', role: 'PARENT' },
  { id: 'u2', name: 'Carlos Admin', email: 'admin@email.com', role: 'ADMIN' },
  { id: 'u3', name: 'Dr. Roberto Santos', email: 'roberto@email.com', role: 'THERAPIST', specialty: 'Fonoaudiologia' },
  { id: 'u4', name: 'Dra. Julia Lima', email: 'julia@email.com', role: 'THERAPIST', specialty: 'Psicologia' },
];

const MOCK_PATIENTS: Patient[] = [
  { id: 'p1', parentId: 'u1', name: 'Lucas Silva', birthDate: '2015-05-10', therapyType: 'Fonoaudiologia', shift: 'Manhã', notes: 'Dificuldade na fala.' },
  { id: 'p2', parentId: 'u1', name: 'Maria Silva', birthDate: '2018-02-20', therapyType: 'Psicologia', shift: 'Tarde', notes: 'Ansiedade escolar.' },
];

const MOCK_REQUESTS: ReportRequest[] = [
  { 
    id: 'r1', 
    patientId: 'p1', 
    parentId: 'u1', 
    status: 'PENDING', 
    requestDate: new Date(Date.now() - 86400000).toISOString(), 
    parentNotes: 'TIPO: Relatórios | FINALIDADE: Consulta Médica (10/10/2024) | ESPECIALIDADE: Fonoaudiologia', 
    isSigned: false 
  }
];

interface AppContextType {
  currentUser: User | null;
  users: User[];
  patients: Patient[];
  requests: ReportRequest[];
  logs: LogEntry[];
  notifications: Notification[];
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  login: (role: UserRole) => void;
  logout: () => void;
  addPatient: (patient: Omit<Patient, 'id' | 'parentId'>) => void;
  createRequest: (patientId: string, notes: string) => void;
  assignTherapist: (requestId: string, therapistId: string) => void;
  updateReportContent: (requestId: string, content: string) => void;
  submitForReview: (requestId: string) => void;
  approveAndUploadReport: (requestId: string, finalFileName: string) => void;
  markNotificationRead: (id: string) => void;
  addLog: (action: string, details: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users] = useState<User[]>(MOCK_USERS);
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [requests, setRequests] = useState<ReportRequest[]>(MOCK_REQUESTS);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Simple logging helper
  const addLog = (action: string, details: string) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      actor: currentUser?.name || 'System',
      action,
      details
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Notification helper
  const notifyUser = (userId: string, message: string, type: Notification['type'] = 'INFO') => {
    const notif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      message,
      type,
      read: false,
      timestamp: new Date().toISOString()
    };
    setNotifications(prev => [notif, ...prev]);
    
    // Play sound if the notified user is currently logged in
    if (currentUser?.id === userId) {
      playSound('NOTIFICATION');
    }
  };

  const login = (role: UserRole) => {
    const user = users.find(u => u.role === role);
    if (user) {
      setCurrentUser(user);
    }
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const addPatient = (patientData: Omit<Patient, 'id' | 'parentId'>) => {
    if (!currentUser) return;
    const newPatient: Patient = {
      id: Math.random().toString(36).substr(2, 9),
      parentId: currentUser.id,
      ...patientData
    };
    setPatients(prev => [...prev, newPatient]);
    addLog('Cadastro Paciente', `Paciente ${newPatient.name} cadastrado por ${currentUser.name}`);
  };

  const createRequest = (patientId: string, notes: string) => {
    if (!currentUser) return;
    const newRequest: ReportRequest = {
      id: Math.random().toString(36).substr(2, 9),
      patientId,
      parentId: currentUser.id,
      status: 'PENDING',
      requestDate: new Date().toISOString(),
      parentNotes: notes,
      isSigned: false
    };
    setRequests(prev => [newRequest, ...prev]);
    
    // Notify Admin
    const admin = users.find(u => u.role === 'ADMIN');
    if (admin) {
      notifyUser(admin.id, `Nova solicitação para ${patients.find(p => p.id === patientId)?.name}`, 'INFO');
      // If we are currently admin (unlikely in this flow, but possible in multi-tab), play sound
      if (currentUser.role === 'ADMIN') playSound('NEW_REQUEST');
    }
    
    addLog('Nova Solicitação', `Solicitação criada para paciente ID ${patientId}`);
  };

  const assignTherapist = (requestId: string, therapistId: string) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId ? { ...req, therapistId, status: 'ASSIGNED' } : req
    ));

    const therapist = users.find(u => u.id === therapistId);
    if (therapist) {
      notifyUser(therapistId, 'Você recebeu uma nova solicitação de relatório.', 'WARNING');
      addLog('Encaminhamento', `Solicitação ${requestId} encaminhada para ${therapist.name}`);
      playSound('ASSIGNED');
    }
  };

  const updateReportContent = (requestId: string, content: string) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId ? { ...req, reportContent: content, status: 'IN_PROGRESS' } : req
    ));
  };

  // Therapist sends to Admin
  const submitForReview = (requestId: string) => {
     setRequests(prev => prev.map(req => {
      if (req.id !== requestId) return req;
      return {
        ...req,
        status: 'REVIEW_PENDING',
      };
    }));

    const req = requests.find(r => r.id === requestId);
    const admin = users.find(u => u.role === 'ADMIN');
    if (admin && req) {
      notifyUser(admin.id, `Relatório enviado para revisão pelo terapeuta ${currentUser?.name}`, 'WARNING');
      addLog('Revisão', `Relatório ${requestId} enviado para revisão.`);
      // Admin sound for receiving finished work from therapist
      playSound('NEW_REQUEST'); 
    }
  };

  // Admin finalizes and "uploads"
  const approveAndUploadReport = (requestId: string, finalFileName: string) => {
    setRequests(prev => prev.map(req => {
      if (req.id !== requestId) return req;
      return {
        ...req,
        status: 'COMPLETED',
        completedDate: new Date().toISOString(),
        finalPdfUrl: finalFileName,
        isSigned: true,
        signatureData: {
          signedBy: currentUser?.name || 'Admin',
          signedAt: new Date().toISOString(),
          hash: Math.random().toString(36).substr(2, 16).toUpperCase()
        }
      };
    }));

    const req = requests.find(r => r.id === requestId);
    if (req) {
      // Notify Parent
      notifyUser(req.parentId, 'O relatório finalizado está disponível para download.', 'SUCCESS');
      // Notify Therapist
      if (req.therapistId) notifyUser(req.therapistId, `Relatório ${requestId} aprovado e publicado pelo admin.`, 'SUCCESS');
      
      addLog('Publicação', `Relatório ${requestId} finalizado e publicado pelo Admin.`);
      playSound('COMPLETED');
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  // Polling simulator
  useEffect(() => {
    const unreadCount = notifications.filter(n => n.userId === currentUser?.id && !n.read).length;
    if (unreadCount > 0) {
       // Logic handled in notifyUser
    }
  }, [notifications, currentUser]);

  return (
    <AppContext.Provider value={{
      currentUser, users, patients, requests, logs, notifications, theme, toggleTheme,
      login, logout, addPatient, createRequest, assignTherapist,
      updateReportContent, submitForReview, approveAndUploadReport, markNotificationRead, addLog
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};