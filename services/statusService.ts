
import { ComplaintStatus } from '../types';

/**
 * MZEE Status Color Utility
 */
export const getStatusColor = (status: string): string => {
  const s = String(status || '').toUpperCase();
  const colors: Record<string, string> = {
    'PENDING': '#f43f5e',
    'ASSIGNED': '#0ea5e9',
    'CLOSED': '#64748b',
    'IN-PROCESS': '#f59e0b',
    'IN PROCESS': '#f59e0b',
    'ON ROOT': '#0ea5e9',
    'VERIFIED': '#10b981',
    'PART REQUIRED': '#f43f5e',
    'REMINDER': '#e11d48',
    'ONLINE': '#22c55e',
    'WORK DONE': '#0d9488',
    'COMPLETED': '#10b981'
  };
  return colors[s] || '#94a3b8';
};

/**
 * Normalizes string status to ComplaintStatus enum
 */
export const normalizeStatus = (val: any): ComplaintStatus => {
  if (!val) return ComplaintStatus.PENDING;
  const s = String(val).trim().toUpperCase();

  if (s === 'WORK DONE' || s === 'DONE' || s === 'FIXED' || s === 'REPAIRED' || s === 'COMPLETED') {
    return ComplaintStatus.WORK_DONE;
  }
  
  if (s.includes('ASSIGNED') || s === 'ASSIGN' || s === 'DISPATCHED') {
    return ComplaintStatus.ASSIGNED;
  }

  if (s.includes('PENDING') || s === 'OPEN' || s === 'NEW') {
    return ComplaintStatus.PENDING;
  }

  if (s.includes('PROCESS') || s === 'WORKING' || s === 'IN-PROGRESS' || s === 'IN PROCESS') {
    return ComplaintStatus.IN_PROCESS;
  }

  if (s === 'VERIFIED' || s === 'CHECKED' || s === 'OK') {
    return ComplaintStatus.VERIFIED;
  }

  if (s === 'CLOSED' || s === 'CLOSE' || s === 'FINISH') {
    return ComplaintStatus.CLOSED;
  }

  if (s.includes('CANCEL') || s === 'REJECTED' || s === 'VOID') {
    return ComplaintStatus.CANCELLED;
  }

  if (s.includes('REMINDER') || s.includes('RE-OPEN') || s.includes('REOPEN')) {
    return ComplaintStatus.REMINDER;
  }

  if (s === 'ONLINE' || s === 'ON-LINE') {
    return ComplaintStatus.ONLINE;
  }

  return ComplaintStatus.PENDING;
};

export const MZEE_STATUS_LIST = Object.values(ComplaintStatus);
