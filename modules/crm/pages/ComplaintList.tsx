
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../../../services/storageService';
import { Complaint, ComplaintStatus, PartConsumed, Technician, Priority, CustomerType } from '../../../types';
import { getStatusColor, MZEE_STATUS_LIST } from '../../../services/statusService';
import { Search, Filter, Printer, Edit3, User, Phone, MapPin, Box, Calendar, UserCheck } from 'lucide-react';

const ComplaintList: React.FC = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  
  const [filterStatuses, setFilterStatuses] = useState<string[]>([]);
  const [filterTechs, setFilterTechs] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchText, setSearchText] = useState('');
  
  const [selectedJob, setSelectedJob] = useState<Complaint | null>(null);
  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState<ComplaintStatus>(ComplaintStatus.PENDING);

  useEffect(() => {
    loadData();
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadData = () => {
    const complaintsData = storageService.getComplaints();
    const techData = storageService.getTechnicians();
    setComplaints(complaintsData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setTechnicians(techData);
  };

  const handleTechAssign = (complaintId: string, techId: string) => {
    const complaint = complaints.find(c => c.id === complaintId);
    if (complaint) {
      const updated = { ...complaint, assignedTechnicianId: techId || undefined };
      storageService.updateComplaint(updated);
      loadData();
    }
  };

  const filteredComplaints = useMemo(() => {
    return complaints.filter(c => {
      // Text Search
      if (searchText) {
        const search = searchText.toLowerCase();
        const match = c.customerNameSnapshot.toLowerCase().includes(search) || 
                      c.phoneSnapshot.includes(search) || 
                      c.id.toLowerCase().includes(search) ||
                      c.productModelSnapshot.toLowerCase().includes(search);
        if (!match) return false;
      }

      if (filterStatuses.length > 0 && !filterStatuses.includes(c.status)) return false;
      if (filterTechs.length > 0) {
        if (!c.assignedTechnicianId || !filterTechs.includes(c.assignedTechnicianId)) return false;
      }
      const jobDate = new Date(c.createdAt).getTime();
      if (startDate) {
        const start = new Date(startDate).setHours(0, 0, 0, 0);
        if (jobDate < start) return false;
      }
      if (endDate) {
        const end = new Date(endDate).setHours(23, 59, 59, 999);
        if (jobDate > end) return false;
      }
      return true;
    });
  }, [complaints, filterStatuses, filterTechs, startDate, endDate, searchText]);

  const handlePrint = (complaint: Complaint) => {
    const customer = storageService.getCustomerById(complaint.customerId);
    const product = storageService.getProductsByCustomer(complaint.customerId).find(p => p.id === complaint.productId);
    if (!customer) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `<html><head><title>IFS-CRM Job Card</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-white p-10 font-sans"><div class="max-w-4xl mx-auto border-4 border-slate-900 p-10 rounded-3xl shadow-2xl"><div class="flex justify-between border-b-4 border-slate-900 pb-6 mb-8"><div><h1 class="text-4xl font-black italic uppercase">IFS SERVICE HUB</h1><p class="text-[10px] font-black tracking-widest text-slate-500 uppercase">Official Maintenance Record</p></div><div class="text-right"><p class="text-2xl font-black text-sky-600">${complaint.id}</p><p class="text-[10px] font-black text-slate-400 uppercase">${new Date(complaint.createdAt).toLocaleString()}</p></div></div><div class="grid grid-cols-2 gap-8 mb-8"><div class="bg-slate-50 p-6 rounded-2xl border border-slate-100"><p class="text-[8px] font-black uppercase text-slate-400 mb-2">PARTY DETAILS</p><p class="text-xl font-black">${customer.name}</p><p class="text-sm font-bold text-sky-600">${customer.mobile}</p><p class="text-[10px] font-bold text-slate-500 mt-2 uppercase">${complaint.visitAddress.fullAddress}, ${complaint.visitAddress.city}</p></div><div class="bg-slate-50 p-6 rounded-2xl border border-slate-100"><p class="text-[8px] font-black uppercase text-slate-400 mb-2">MACHINE DETAILS</p><p class="text-xl font-black">${product?.model || 'N/A'}</p><p class="text-sm font-bold text-slate-500">${product?.serialNumber || 'N/A'}</p><p class="text-[10px] font-bold text-slate-400 mt-2 uppercase">CATEGORY: ${complaint.productType || 'N/A'}</p></div></div><div class="mb-10 p-8 bg-sky-50 border-2 border-sky-100 rounded-[2rem]"><p class="text-[8px] font-black uppercase text-sky-500 mb-2 tracking-widest">FAULT REPORT / SHIKAYAT</p><p class="italic text-lg font-medium leading-relaxed">"${complaint.faultDescription}"</p></div><div class="mt-20 border-t-2 border-dashed pt-10 flex justify-between px-10"><div class="text-center w-48 border-t border-slate-300 pt-2 text-[9px] font-black uppercase tracking-widest text-slate-400">Party Signature</div><div class="text-center w-48 border-t border-slate-300 pt-2 text-[9px] font-black uppercase tracking-widest text-slate-400">Official Stamp</div></div></div></body></html>`;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Top Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div className="relative flex-1 group w-full">
          <Search size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Party Name, Mobile ya ID se talaash karein..." 
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full pl-14 pr-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-4 ring-sky-100 outline-none text-sm font-black transition-all"
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border-2 ${isFilterOpen ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'}`}
          >
            <Filter size={16} /> Filters
          </button>
          
          <button onClick={loadData} className="p-4 bg-sky-50 text-sky-600 rounded-2xl hover:bg-sky-100 transition-all border border-sky-100">
            <i className="fas fa-rotate text-sm"></i>
          </button>
        </div>
      </div>

      {/* Expanded Filter Panel */}
      {isFilterOpen && (
        <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-8 animate-in slide-in-from-top-4 duration-300">
          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Box size={12}/> Current Status</p>
            <div className="flex flex-wrap gap-2">
              {MZEE_STATUS_LIST.slice(0, 8).map(s => (
                <button 
                  key={s} 
                  onClick={() => setFilterStatuses(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all border-2 ${filterStatuses.includes(s) ? 'bg-sky-500 border-sky-500 text-white' : 'bg-slate-50 border-slate-50 text-slate-400'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><User size={12}/> Staff (Mistri)</p>
            <div className="flex flex-wrap gap-2">
              {technicians.map(t => (
                <button 
                  key={t.id} 
                  onClick={() => setFilterTechs(prev => prev.includes(t.id) ? prev.filter(x => x !== t.id) : [...prev, t.id])}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all border-2 ${filterTechs.includes(t.id) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-50 text-slate-400'}`}
                >
                  {t.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Calendar size={12}/> Timeline</p>
            <div className="grid grid-cols-2 gap-2">
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-slate-50 p-2.5 rounded-xl text-[10px] font-black outline-none border-none" />
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-slate-50 p-2.5 rounded-xl text-[10px] font-black outline-none border-none" />
            </div>
            <button onClick={() => {setFilterStatuses([]); setFilterTechs([]); setStartDate(''); setEndDate(''); setSearchText('');}} className="w-full py-2.5 bg-slate-100 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-widest">Clear All</button>
          </div>
        </div>
      )}

      {/* Main Complaint Table */}
      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5">Job ID</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5">Tarikh</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5">Party Details</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5">Mobile #</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5">Machine Model</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5">Address / Area</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5">Status</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5">Assigned Staff</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-right">Settings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-8 py-32 text-center text-slate-300 italic font-black uppercase tracking-widest">
                    <div className="flex flex-col items-center gap-4">
                      <Search size={48} className="opacity-20" />
                      Koi record nahi mila.
                    </div>
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-slate-50/80 transition-all group">
                    <td className="px-6 py-5">
                      <span className="text-[11px] font-black bg-slate-100 text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200">
                        #{complaint.id.split('-')[1]}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-[11px] font-black text-slate-800 flex items-center gap-2"><Calendar size={12} className="text-slate-300"/> {new Date(complaint.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <p className="text-[13px] font-black text-slate-900 uppercase tracking-tight">{complaint.customerNameSnapshot}</p>
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md w-max mt-1 text-white ${
                          complaint.customerTypeSnapshot === CustomerType.WAREHOUSE ? 'bg-slate-500' :
                          complaint.customerTypeSnapshot === CustomerType.DEALER ? 'bg-indigo-500' :
                          complaint.customerTypeSnapshot === CustomerType.CORPORATE ? 'bg-emerald-500' : 'bg-sky-500'
                        }`}>{complaint.customerTypeSnapshot}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <a href={`tel:${complaint.phoneSnapshot}`} className="text-[12px] font-black text-sky-600 hover:underline flex items-center gap-2">
                        <Phone size={12}/> {complaint.phoneSnapshot}
                      </a>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-[11px] font-black text-slate-700 flex items-center gap-2"><Box size={12} className="text-slate-300"/> {complaint.productModelSnapshot}</p>
                    </td>
                    <td className="px-6 py-5 max-w-[200px]">
                      <p className="text-[10px] font-bold text-slate-500 uppercase leading-tight truncate flex items-start gap-2"><MapPin size={12} className="text-rose-400 shrink-0"/> {complaint.visitAddress.fullAddress}, {complaint.visitAddress.area}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span 
                        className="px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest text-white shadow-sm inline-block"
                        style={{ backgroundColor: getStatusColor(complaint.status) }}
                      >
                        {complaint.status}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <UserCheck size={14} className={complaint.assignedTechnicianId ? "text-emerald-500" : "text-slate-300"} />
                        <select 
                          value={complaint.assignedTechnicianId || ''} 
                          onChange={(e) => handleTechAssign(complaint.id, e.target.value)}
                          className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-1.5 text-[10px] font-black text-slate-800 focus:ring-2 ring-sky-100 outline-none cursor-pointer appearance-none pr-6 relative"
                        >
                          <option value="">Staff Chunein...</option>
                          {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => {setSelectedJob(complaint); setStatus(complaint.status); setRemarks(complaint.technicianRemarks || '');}} className="p-2.5 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><Edit3 size={16}/></button>
                        <button onClick={() => handlePrint(complaint)} className="p-2.5 text-slate-900 hover:bg-slate-100 rounded-xl transition-all"><Printer size={16}/></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {selectedJob && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[500] flex items-center justify-center p-6 animate-in fade-in duration-200">
           <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
                 <div>
                    <h3 className="text-2xl font-black italic tracking-tight">Record Update: {selectedJob.id}</h3>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Status aur Remarks update karein</p>
                 </div>
                 <button onClick={() => setSelectedJob(null)} className="w-12 h-12 rounded-full hover:bg-white/10 flex items-center justify-center transition-all"><i className="fas fa-times text-xl"></i></button>
              </div>
              <div className="p-10 space-y-8 overflow-y-auto">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Lifecycle Status</label>
                    <div className="grid grid-cols-2 gap-3">
                       {MZEE_STATUS_LIST.slice(0, 10).map(s => (
                          <button 
                            key={s} 
                            onClick={() => setStatus(s as ComplaintStatus)}
                            className={`p-4 rounded-2xl text-[10px] font-black uppercase border-2 transition-all ${status === s ? 'bg-sky-500 border-sky-500 text-white shadow-lg' : 'bg-slate-50 border-slate-50 text-slate-400 hover:border-slate-200'}`}
                          >
                             {s}
                          </button>
                       ))}
                    </div>
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Add Field Note / Remarks</label>
                    <textarea 
                      value={remarks}
                      onChange={e => setRemarks(e.target.value)}
                      placeholder="Aaj ka kaam yahan likhein..."
                      className="w-full p-6 bg-slate-50 border-2 border-slate-50 rounded-[2rem] outline-none focus:border-sky-500 focus:bg-white text-sm font-black transition-all"
                      rows={4}
                    />
                 </div>
                 <div className="flex gap-4 pt-4">
                    <button onClick={() => {
                        const updated = { ...selectedJob, status, technicianRemarks: remarks.toUpperCase(), logs: [...(selectedJob.logs || []), { timestamp: new Date().toISOString(), action: status, remarks: remarks.toUpperCase() }] };
                        storageService.updateComplaint(updated);
                        loadData();
                        setSelectedJob(null);
                    }} className="flex-1 py-5 bg-slate-900 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl hover:bg-black transition-all">Update Machine Record</button>
                    <button onClick={() => setSelectedJob(null)} className="px-10 py-5 bg-slate-100 text-slate-400 rounded-[2rem] font-black text-sm uppercase tracking-widest">Cancel</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintList;
