
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Complaint, Customer, Technician, ThemeType, ComplaintStatus, TechReport } from '../types';
import { storageService } from '../services/storageService';

interface DataContextType {
  complaints: Complaint[];
  customers: Customer[];
  technicians: Technician[];
  // Added dealers to context type to support technician portal dropdown
  dealers: Array<{ id: string; name: string }>;
  currentUser: { id: string; name: string } | null;
  currentTheme: ThemeType;
  isSidebarOpen: boolean;
  isOnline: boolean;
  setTheme: (theme: ThemeType) => void;
  toggleSidebar: () => void;
  updateComplaintStatus: (id: string, status: ComplaintStatus, remarks: string, photos: string[], audio?: string) => Promise<void>;
  submitTechReport: (id: string, report: TechReport, unitUpdate: any) => Promise<void>;
  updateComplaintDetails: (id: string, details: any) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  // Added dealers state with some default data to resolve initialization errors
  const [dealers, setDealers] = useState<Array<{ id: string; name: string }>>([
    { id: 'D-001', name: 'Al-Madina Electronics' },
    { id: 'D-002', name: 'Lahore Center' },
    { id: 'D-003', name: 'Hafeez Center Shop 42' }
  ]);
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(ThemeType.MZEE);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    setComplaints(storageService.getComplaints());
    setCustomers(storageService.getCustomers());
    setTechnicians(storageService.getTechnicians());

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const setTheme = (theme: ThemeType) => setCurrentTheme(theme);
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const updateComplaintStatus = async (id: string, status: ComplaintStatus, remarks: string, photos: string[], audio?: string) => {
    const job = storageService.getComplaints().find(c => c.id === id);
    if (job) {
      const updated = {
        ...job,
        status,
        technicianRemarks: remarks,
        images: photos,
        logs: [...(job.logs || []), { timestamp: new Date().toISOString(), action: status, remarks }]
      };
      storageService.updateComplaint(updated);
      setComplaints(storageService.getComplaints());
    }
  };

  const submitTechReport = async (id: string, report: TechReport, unitUpdate: any) => {
    const job = storageService.getComplaints().find(c => c.id === id);
    if (job) {
      const updated = {
        ...job,
        ...unitUpdate,
        status: ComplaintStatus.WORK_DONE,
        techReport: report,
        logs: [...(job.logs || []), { timestamp: new Date().toISOString(), action: ComplaintStatus.WORK_DONE, remarks: report.remarks }]
      };
      storageService.updateComplaint(updated);
      setComplaints(storageService.getComplaints());
    }
  };

  const updateComplaintDetails = async (id: string, details: any) => {
    const job = storageService.getComplaints().find(c => c.id === id);
    if (job) {
      const updated = { ...job, ...details };
      storageService.updateComplaint(updated);
      setComplaints(storageService.getComplaints());
    }
  };

  return (
    <DataContext.Provider value={{
      complaints, customers, technicians, dealers,
      currentUser: { id: 'admin-habib', name: 'Habib Admin' },
      currentTheme, isSidebarOpen, isOnline,
      setTheme, toggleSidebar, updateComplaintStatus, submitTechReport, updateComplaintDetails
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};
