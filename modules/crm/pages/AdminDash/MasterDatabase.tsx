
import React from 'react';
import ComplaintList from '../ComplaintList';

const MasterDatabase: React.FC = () => {
  return (
    <div className="p-8 bg-slate-50 min-h-full">
      <div className="mb-10 flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-black italic tracking-tighter text-slate-900 leading-none">Operational Ledger</h2>
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mt-3">MZEE Service Network - Master View</p>
        </div>
        <div className="flex gap-4">
           <div className="px-8 py-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Server Connection</p>
              <p className="text-xs font-black text-emerald-500 uppercase flex items-center gap-2 mt-1">
                 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Synchronized
              </p>
           </div>
        </div>
      </div>
      
      <ComplaintList />
    </div>
  );
};

export default MasterDatabase;
