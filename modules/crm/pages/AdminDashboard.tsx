
import React, { useState } from 'react';
import { useData } from '../../../context/DataContext';
import MasterDatabase from './AdminDash/MasterDatabase';
import { 
  Database, Banknote, Settings2, 
  ChevronDown, Zap, PieChart, PlusSquare, Users, UserCheck, Store, Landmark, Wallet, Layers, ChartBar, HardDriveDownload, Hammer, Package, Truck, AlertTriangle
} from 'lucide-react';

type AdminTab = 'SERVICE_COMPLAINT' | 'REPORTS' | 'DSC_INCENTIVE' | 'DATA_MGMT' | 'SETTLEMENT_DESK' | 'STAFF_MGMT' | 'BULK_REGISTER' | 'SYSTEM_CONSOLE' | 'STAFF_LOGS' | 'DEALERS' | 'COLLECTION' | 'EXPENSE' | 'FINANCIAL_SUMMARY' | 'SYSTEM_DEBUG' | 'STORE_INVENTORY' | 'PARTS_ISSUANCE' | 'OUTSTANDING';

export default function AdminDashboard() {
  const { complaints, isSidebarOpen, currentUser } = useData();
  const [activeTab, setActiveTab] = useState<AdminTab>('SERVICE_COMPLAINT');
  const [openMenus, setOpenMenus] = useState<string[]>(['MAIN MENU', 'OPERATIONS']);

  const isHabib = currentUser?.id === 'admin-habib' || currentUser?.name?.includes('DEVELOPER');

  const toggleMenu = (name: string) => {
    setOpenMenus(prev => prev.includes(name) ? prev.filter(m => m !== name) : [...prev, name]);
  };

  const NavItem = ({ id, label, icon: Icon, colorClass = "text-sky-700" }: { id: AdminTab, label: string, icon: any, colorClass?: string }) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-4 pl-12 pr-4 py-4 text-[13px] font-black uppercase tracking-widest transition-all ${activeTab === id ? `bg-white ${colorClass} border-r-8 border-current shadow-md scale-[1.02]` : 'text-slate-500 hover:bg-white hover:text-slate-900'}`}
    >
      <Icon size={18} className={activeTab === id ? 'animate-pulse' : 'text-slate-400'} />
      {label}
    </button>
  );

  const MenuHeader = ({ name, icon: Icon, activeColor = "text-slate-900" }: { name: string, icon: any, activeColor?: string }) => {
    const isOpen = openMenus.includes(name);
    return (
      <button 
        onClick={() => toggleMenu(name)}
        className={`w-full flex items-center justify-between px-6 py-5 text-[12px] font-black uppercase tracking-[0.2em] transition-all border-b border-slate-100 ${isOpen ? `${activeColor} bg-slate-50` : 'text-slate-400 hover:bg-slate-50'}`}
      >
        <div className="flex items-center gap-4">
          <Icon size={20} className={isOpen ? 'text-blue-600' : ''} />
          {name}
        </div>
        <ChevronDown size={16} className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'SERVICE_COMPLAINT': return <MasterDatabase />;
      case 'REPORTS': return <div className="p-20 text-center font-black uppercase tracking-widest text-slate-300">Reporting Engine Loading...</div>;
      case 'OUTSTANDING': return <div className="p-20 text-center font-black uppercase tracking-widest text-rose-300">Outstanding Tracker Active</div>;
      case 'STORE_INVENTORY': return <div className="p-20 text-center font-black uppercase tracking-widest text-indigo-300">Inventory Control Active</div>;
      default: return <div className="p-20 text-center font-black uppercase tracking-widest text-slate-300">Module Under Configuration</div>;
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden">
      <aside className={`${isSidebarOpen ? 'w-72' : 'w-0'} bg-white border-r-2 border-slate-200 transition-all duration-300 flex flex-col shrink-0 overflow-hidden shadow-2xl z-[200]`}>
        <div className="p-8 border-b-4 border-slate-100 bg-[#0f172a] text-white flex items-center gap-4 shrink-0">
           <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg"><Layers size={28} /></div>
           <div className="flex flex-col"><span className="font-black uppercase text-[14px] tracking-tight leading-none">MZEE CRM</span><span className="text-[10px] font-bold text-sky-400 uppercase tracking-widest mt-1">Admin Control</span></div>
        </div>

        <nav className="flex-1 overflow-y-auto custom-sidebar-scrollbar pb-10">
          <MenuHeader name="MAIN MENU" icon={Zap} activeColor="text-blue-600" />
          {openMenus.includes('MAIN MENU') && (
            <div className="bg-slate-50/50">
              <NavItem id="SERVICE_COMPLAINT" label="Master List" icon={Database} />
              <NavItem id="BULK_REGISTER" label="Add Multiple Jobs" icon={PlusSquare} />
              <NavItem id="REPORTS" label="Reports & Stats" icon={PieChart} colorClass="text-sky-700" />
              <NavItem id="OUTSTANDING" label="Unpaid Jobs" icon={AlertTriangle} colorClass="text-rose-700" />
            </div>
          )}

          <MenuHeader name="INVENTORY" icon={Package} activeColor="text-indigo-600" />
          {openMenus.includes('INVENTORY') && (
            <div className="bg-slate-50/50">
              <NavItem id="STORE_INVENTORY" label="Store Items" icon={Package} colorClass="text-indigo-700" />
              <NavItem id="PARTS_ISSUANCE" label="Issue / Returns" icon={Truck} colorClass="text-indigo-700" />
            </div>
          )}

          {isHabib && (
            <>
              <MenuHeader name="ACCOUNTS" icon={Landmark} activeColor="text-emerald-600" />
              {openMenus.includes('ACCOUNTS') && (
                <div className="bg-slate-50/50">
                  <NavItem id="COLLECTION" label="Cash Recovery" icon={Landmark} colorClass="text-emerald-700" />
                  <NavItem id="EXPENSE" label="Direct Expenses" icon={Wallet} colorClass="text-rose-700" />
                  <NavItem id="FINANCIAL_SUMMARY" label="Profit Summary" icon={ChartBar} colorClass="text-indigo-700" />
                  <NavItem id="DSC_INCENTIVE" label="Staff Commission" icon={Banknote} colorClass="text-amber-700" />
                </div>
              )}
            </>
          )}

          {isHabib && (
            <>
              <MenuHeader name="SYSTEM SETUP" icon={Settings2} />
              {openMenus.includes('SYSTEM SETUP') && (
                <div className="bg-slate-50/50">
                  <NavItem id="DATA_MGMT" label="Excel Import" icon={HardDriveDownload} colorClass="text-indigo-700" />
                  <NavItem id="DEALERS" label="Dealers List" icon={Store} colorClass="text-indigo-700" />
                  <NavItem id="STAFF_MGMT" label="Staff Registry" icon={Users} colorClass="text-indigo-700" />
                  <NavItem id="STAFF_LOGS" label="Attendance" icon={UserCheck} colorClass="text-amber-700" />
                  <NavItem id="SYSTEM_CONSOLE" label="Master Rules" icon={Settings2} colorClass="text-slate-700" />
                  <NavItem id="SYSTEM_DEBUG" label="Data Repair Tool" icon={Hammer} colorClass="text-rose-700" />
                </div>
              )}
            </>
          )}
        </nav>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-20 bg-white border-b flex items-center justify-between px-10 shrink-0">
          <div className="flex items-center gap-6">
             <button onClick={() => window.location.reload()} className="p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all"><Zap size={20} className="text-blue-600" /></button>
             <h1 className="font-black uppercase tracking-tight text-xl italic">{activeTab.replace('_', ' ')}</h1>
          </div>
          <div className="flex items-center gap-6">
             <div className="text-right">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Operator</p>
                <p className="font-black text-slate-900">{currentUser?.name}</p>
             </div>
             <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-lg shadow-indigo-100">H</div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
