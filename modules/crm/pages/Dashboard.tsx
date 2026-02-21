
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../../../services/storageService';
import { dbService } from '../../../services/dbService';
import { Complaint, ComplaintStatus, Priority, CustomerType } from '../../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Phone, Search, Zap, LayoutDashboard, CheckCircle, AlertTriangle, Users } from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [customerCount, setCustomerCount] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    setComplaints(storageService.getComplaints());
    setCustomerCount(storageService.getCustomers().length);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    
    setIsSearching(true);
    setTimeout(() => {
      const result = dbService.getCustomerCompleteHistory(query);
      setIsSearching(false);
      
      if (result) {
        navigate(`/log?customerId=${result.customer.id}`);
      } else {
        navigate(`/customers?prefill=${query}`);
      }
    }, 400);
  };

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === ComplaintStatus.PENDING).length,
    resolved: complaints.filter(c => c.status === ComplaintStatus.WORK_DONE).length,
    critical: complaints.filter(c => c.priority === Priority.CRITICAL).length
  };

  const chartData = [
    { name: 'New Case', value: stats.pending, color: '#f43f5e' },
    { name: 'In Technical', value: complaints.filter(c => c.status === ComplaintStatus.IN_PROCESS).length, color: '#3b82f6' },
    { name: 'Resolved', value: stats.resolved, color: '#10b981' },
    { name: 'Closed', value: complaints.filter(c => c.status === ComplaintStatus.CLOSED).length, color: '#64748b' },
  ];

  return (
    <div className="space-y-10 pb-20">
      {/* Smart Search Panel */}
      <div className="bg-slate-900 rounded-[3.5rem] p-12 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
          <LayoutDashboard size={300} className="text-white" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-sky-500/20 rounded-full text-sky-400 text-[10px] font-black uppercase tracking-[0.3em] mb-6">
            <Zap size={10} /> Intelligent Customer Hub
          </div>
          <h2 className="text-5xl font-black text-white mb-4 italic tracking-tighter leading-tight">Customer Search & Verification</h2>
          <p className="text-slate-400 text-lg mb-10 font-medium leading-relaxed max-w-xl">Enter customer mobile number to access service history or register a new record.</p>
          
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 group">
              <Phone size={22} className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-sky-500 transition-colors" />
              <input 
                type="text" 
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Mobile Number (03XX-XXXXXXX)" 
                className="w-full pl-18 pr-8 py-7 rounded-[2.5rem] bg-white border-none shadow-2xl text-slate-800 font-black text-2xl focus:ring-8 ring-sky-500/20 outline-none transition-all placeholder:text-slate-300"
              />
            </div>
            <button 
              type="submit"
              disabled={isSearching}
              className="bg-sky-500 text-white px-14 py-7 rounded-[2.5rem] font-black text-sm uppercase tracking-[0.2em] hover:bg-sky-600 transition-all flex items-center justify-center gap-4 shadow-xl shadow-sky-500/20 hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {isSearching ? <i className="fas fa-spinner fa-spin"></i> : <Search size={20} />}
              Search Record
            </button>
          </form>
        </div>
      </div>

      {/* Basic Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Total Customers', value: customerCount, icon: Users, color: 'bg-indigo-600', sub: 'Across All Entities' },
          { label: 'Active Complaints', value: stats.total - stats.resolved - complaints.filter(c => c.status === ComplaintStatus.CLOSED).length, icon: Zap, color: 'bg-amber-500', sub: 'Unresolved Cases' },
          { label: 'Total Resolved', value: stats.resolved, icon: CheckCircle, color: 'bg-emerald-500', sub: 'Service Work Done' },
          { label: 'Critical Cases', value: stats.critical, icon: AlertTriangle, color: 'bg-rose-500', sub: 'Immediate Attention' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:border-sky-200 transition-all group">
            <div className={`w-16 h-16 rounded-2xl ${stat.color} flex items-center justify-center text-white shadow-lg mb-6 group-hover:scale-110 transition-transform`}>
              <stat.icon size={24} />
            </div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{stat.label}</p>
            <h4 className="text-4xl font-black text-slate-900 mt-2 tracking-tight">{stat.value}</h4>
            <p className="text-[9px] font-bold text-slate-300 uppercase mt-2">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-center mb-10 px-4">
             <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest flex items-center gap-3">
               <div className="w-2 h-2 bg-sky-500 rounded-full animate-ping"></div> Service Performance Analytics
             </h3>
          </div>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={20}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} fontWeight="900" tick={{fill: '#94a3b8'}} dy={15} />
                <YAxis axisLine={false} tickLine={false} fontSize={10} fontWeight="900" tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', fontWeight: 'bold', fontSize: '11px'}}
                />
                <Bar dataKey="value" radius={[15, 15, 0, 0]} barSize={60}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm flex flex-col">
          <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest mb-10 px-2">Recent Support Tickets</h3>
          <div className="space-y-6 flex-1 overflow-y-auto custom-sidebar-scrollbar pr-2">
            {complaints.slice(0, 6).map((c) => (
              <div key={c.id} onClick={() => navigate('/list')} className="flex gap-5 items-center p-4 rounded-3xl hover:bg-slate-50 transition-all cursor-pointer border border-transparent hover:border-slate-100">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                    c.customerTypeSnapshot === CustomerType.WAREHOUSE ? 'bg-slate-100 text-slate-500' :
                    c.customerTypeSnapshot === CustomerType.DEALER ? 'bg-indigo-50 text-indigo-500' : 'bg-sky-50 text-sky-500'
                }`}>
                  <i className="fas fa-file-invoice text-sm"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-black text-slate-800 truncate leading-none uppercase tracking-tight">{c.customerNameSnapshot}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span> {c.productModelSnapshot}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[8px] font-black text-sky-600 bg-sky-50 px-2 py-0.5 rounded uppercase">#{c.id.split('-')[1]}</span>
                    <span className={`text-[8px] font-black uppercase ${c.status === ComplaintStatus.WORK_DONE ? 'text-emerald-500' : 'text-amber-500'}`}>{c.status}</span>
                  </div>
                </div>
              </div>
            ))}
            {complaints.length === 0 && <p className="text-center text-slate-300 italic py-16 text-sm">No active complaints found.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
