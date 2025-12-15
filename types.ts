export type UserRole = 'PARENT' | 'ADMIN' | 'THERAPIST';

export type RequestStatus = 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'REVIEW_PENDING' | 'COMPLETED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  specialty?: string; // For therapists
}

export interface Patient {
  id: string;
  parentId: string;
  name: string;
  birthDate: string;
  therapyType: string;
  shift?: 'Manhã' | 'Tarde' | 'Integral'; // Added Shift
  notes: string;
}

export interface ReportRequest {
  id: string;
  patientId: string;
  parentId: string;
  therapistId?: string;
  status: RequestStatus;
  requestDate: string;
  parentNotes: string;
  therapistNotes?: string; // Internal notes
  reportContent?: string;
  finalPdfUrl?: string; // URL/Name of the uploaded final PDF
  completedDate?: string;
  isSigned: boolean;
  signatureData?: {
    signedBy: string;
    signedAt: string;
    hash: string;
  };
}

export interface LogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING';
  read: boolean;
  timestamp: string;
}