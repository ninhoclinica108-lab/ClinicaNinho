import { jsPDF } from 'jspdf';
import { ReportRequest, User, Patient } from './types';

// --- Sound Utilities (Web Audio API) ---
const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

const playTone = (freq: number, type: OscillatorType, duration: number, delay: number = 0) => {
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
  
  gain.gain.setValueAtTime(0.1, audioCtx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + delay + duration);
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration);
};

export const playSound = (event: 'NEW_REQUEST' | 'ASSIGNED' | 'COMPLETED' | 'NOTIFICATION') => {
  switch (event) {
    case 'NEW_REQUEST': // Soft chime
      playTone(440, 'sine', 0.5);
      playTone(554, 'sine', 0.5, 0.1);
      break;
    case 'ASSIGNED': // Quick beep
      playTone(600, 'square', 0.1);
      break;
    case 'COMPLETED': // Success chord
      playTone(400, 'triangle', 0.6);
      playTone(500, 'triangle', 0.6, 0.1);
      playTone(600, 'triangle', 0.8, 0.2);
      break;
    case 'NOTIFICATION': // Simple blip
      playTone(800, 'sine', 0.1);
      break;
  }
};

// --- PDF Generator ---
export const generatePDF = (request: ReportRequest, patient: Patient, therapist: User) => {
  // If there is an uploaded file simulation, we would download that. 
  // For this mock, if finalPdfUrl exists, we just alert (in a real app, window.open).
  // But to keep the "Download" button working for the demo, we generate the PDF based on content.
  
  const doc = new jsPDF();
  const margin = 20;
  let cursorY = margin;

  // Header
  doc.setFillColor(15, 118, 110); // Teal 700
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text("Relatório Terapêutico", margin, 25);
  doc.setFontSize(10);
  doc.text(`ID: ${request.id.slice(0, 8).toUpperCase()}`, 150, 25);

  cursorY = 55;
  doc.setTextColor(0, 0, 0);

  // Patient Info Box
  doc.setDrawColor(200, 200, 200);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, cursorY, 170, 35, 3, 3, 'FD');
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Dados do Paciente", margin + 5, cursorY + 8);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Nome: ${patient.name}`, margin + 5, cursorY + 18);
  doc.text(`Nascimento: ${new Date(patient.birthDate).toLocaleDateString('pt-BR')}`, margin + 5, cursorY + 24);
  doc.text(`Idade: ${calculateAge(patient.birthDate)} anos`, margin + 60, cursorY + 24);
  doc.text(`Terapia: ${patient.therapyType}`, margin + 110, cursorY + 18);
  if(patient.shift) doc.text(`Turno: ${patient.shift}`, margin + 110, cursorY + 24);
  
  cursorY += 45;

  // Content
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Avaliação / Parecer Técnico", margin, cursorY);
  cursorY += 10;
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  
  // Strip HTML tags for PDF generation in this simple version
  const cleanContent = (request.reportContent || "Sem conteúdo.").replace(/<[^>]+>/g, '');
  const splitText = doc.splitTextToSize(cleanContent, 170);
  doc.text(splitText, margin, cursorY);

  cursorY += (splitText.length * 7) + 20;

  // Footer / Signature (Gov.br simulation)
  if (request.isSigned && request.signatureData) {
    if (cursorY > 240) {
      doc.addPage();
      cursorY = margin;
    }

    doc.setDrawColor(19, 81, 180); // Gov Blue
    doc.setLineWidth(1);
    doc.line(margin, cursorY, 190, cursorY);
    cursorY += 10;

    // Gov Logo Simulation text
    doc.setTextColor(19, 81, 180);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("gov.br", margin, cursorY);
    
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Documento assinado digitalmente", margin, cursorY + 6);
    
    doc.setFont("helvetica", "bold");
    doc.text(therapist.name, margin, cursorY + 12);
    doc.setFont("helvetica", "normal");
    doc.text(`Terapeuta Responsável - ${therapist.specialty || 'Geral'}`, margin, cursorY + 16);
    
    doc.text(`Data: ${new Date(request.signatureData.signedAt).toLocaleString('pt-BR')}`, 120, cursorY + 12);
    doc.text(`Hash: ${request.signatureData.hash}`, 120, cursorY + 16);
  }

  doc.save(`Relatorio_${patient.name.replace(/\s/g, '_')}_${request.requestDate.split('T')[0]}.pdf`);
};

// --- Formatters ---
export const formatDate = (isoString: string) => {
  return new Date(isoString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const calculateAge = (birthDate: string) => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

export const getStatusLabel = (status: ReportRequest['status']) => {
  switch (status) {
    case 'PENDING': return 'Pendente';
    case 'ASSIGNED': return 'Em Análise';
    case 'IN_PROGRESS': return 'Em Elaboração';
    case 'REVIEW_PENDING': return 'Em Revisão (Admin)';
    case 'COMPLETED': return 'Concluído';
    default: return status;
  }
};

export const getStatusColor = (status: ReportRequest['status']) => {
  switch (status) {
    case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'ASSIGNED': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'IN_PROGRESS': return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'REVIEW_PENDING': return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'COMPLETED': return 'bg-green-100 text-green-800 border-green-200';
    default: return 'bg-gray-100 text-gray-800';
  }
};