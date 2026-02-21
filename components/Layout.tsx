
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: 'fa-gauge-high', label: 'Dashboard' },
    { path: '/customers', icon: 'fa-user-plus', label: 'Customer Register' },
    { path: '/products', icon: 'fa-box', label: 'Product Entry' },
    { path: '/log', icon: 'fa-file-signature', label: 'Complaint Register' },
    { path: '/list', icon: 'fa-table-list', label: 'Complaint Log' },
    { path: '/technician', icon: 'fa-screwdriver-wrench', label: 'Technician Portal' },
    { path: '/admin', icon: 'fa-user-tie', label: 'Admin Dashboard' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex-shrink-0 flex flex-col">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-sky-500 rounded flex items-center justify-center shadow-lg shadow-sky-500/20">
            <i className="fas fa-headset text-sm"></i>
          </div>
          <span className="font-black text-xl tracking-tighter italic uppercase">IFS CRM</span>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto custom-sidebar-scrollbar">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 p-3.5 rounded-xl transition-all duration-200 ${
                location.pathname === item.path 
                  ? 'bg-sky-600 shadow-lg shadow-sky-500/20 text-white translate-x-1' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <i className={`fas ${item.icon} w-5 text-center text-sm`}></i>
              <span className="font-bold text-[13px] uppercase tracking-wide">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800 text-[10px] text-slate-500 text-center font-black uppercase tracking-widest">
          Customer Support System v2.5
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 shadow-sm shrink-0 z-10">
          <h1 className="text-lg font-black text-slate-800 flex items-center gap-3 uppercase italic">
            <div className="w-1.5 h-6 bg-sky-500 rounded-full"></div>
            {navItems.find(item => item.path === location.pathname)?.label || 'Record Management'}
          </h1>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 pl-6 border-l border-slate-100">
              <div className="text-right">
                <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">System Admin</p>
                <p className="text-[9px] text-emerald-500 font-black uppercase tracking-tighter">Live Session Active</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 border-2 border-white shadow-sm flex items-center justify-center text-slate-400">
                <i className="fas fa-user-shield"></i>
              </div>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-8 bg-[#fdfdfd] scroll-smooth">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
