
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storageService } from '../../../services/storageService';
import { Customer, Product, Complaint, ComplaintStatus } from '../../../types';

const CustomerHistory: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | undefined>();
  const [products, setProducts] = useState<Product[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    if (id) {
      const c = storageService.getCustomerById(id);
      if (!c) return;
      setCustomer(c);
      setProducts(storageService.getProductsByCustomer(id));
      setComplaints(storageService.getComplaints().filter(comp => comp.customerId === id));
    }
  }, [id]);

  if (!customer) return <div className="p-8 text-center text-slate-500 italic">Account missing.</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
        <div className="flex items-center gap-8">
          <div className="w-20 h-20 rounded-3xl bg-indigo-600 flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-indigo-100">{customer.name.substring(0, 2)}</div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 leading-tight">{customer.name}</h2>
            <div className="flex gap-6 mt-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><i className="fas fa-id-badge text-indigo-500"></i> {customer.id}</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><i className="fas fa-phone text-indigo-500"></i> {customer.mobile}</span>
            </div>
          </div>
        </div>
        <button onClick={() => navigate('/customers')} className="bg-slate-50 hover:bg-slate-100 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Back to Master</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-8 lg:col-span-1">
          {/* Address Portfolio */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Location Portfolio</h3>
            <div className="space-y-3">
              {customer.addresses.map(addr => (
                <div key={addr.id} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between mb-2">
                    <span className="text-[9px] font-black bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded uppercase">{addr.label}</span>
                    <i className="fas fa-map-pin text-slate-200"></i>
                  </div>
                  <p className="text-sm font-black text-slate-800 leading-tight">{addr.fullAddress}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{addr.area}, {addr.city}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Product Assets */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Registered Assets</h3>
            <div className="space-y-3">
              {products.map(p => (
                <div key={p.id} className="bg-slate-900 text-white p-5 rounded-3xl shadow-xl shadow-slate-200">
                  <div className="flex justify-between items-start mb-3">
                    <p className="text-sm font-black">{p.name}</p>
                    <i className="fas fa-box text-slate-600"></i>
                  </div>
                  <div className="space-y-1 opacity-80">
                    <p className="text-[9px] font-bold uppercase flex justify-between"><span>Model</span> <span className="text-indigo-400 font-mono">{p.model}</span></p>
                    <p className="text-[9px] font-bold uppercase flex justify-between"><span>Serial</span> <span className="text-indigo-400 font-mono">{p.serialNumber}</span></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Complaints History */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] ml-2">Historical Service Log</h3>
          <div className="relative border-l-4 border-slate-100 ml-4 pl-10 space-y-8 py-4">
            {complaints.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(c => (
              <div key={c.id} className="relative">
                <div className="absolute -left-[54px] top-2 w-6 h-6 rounded-full bg-white border-4 border-indigo-600 shadow-md"></div>
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm group hover:border-indigo-200 transition-all">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-xl uppercase tracking-widest mr-3">{c.id}</span>
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                    {/* Fix: Changed RESOLVED to WORK_DONE as it's the closest existing status in ComplaintStatus enum */}
                    <span className={`text-[9px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${c.status === ComplaintStatus.WORK_DONE ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{c.status}</span>
                  </div>
                  
                  <div className="mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[8px] font-black text-indigo-500 uppercase mb-1 tracking-widest">Service Site for this Job</p>
                    <p className="text-xs font-black text-slate-800 leading-tight truncate">{c.visitAddress.fullAddress}</p>
                  </div>

                  <h4 className="text-lg font-black text-slate-900 mb-2">{c.productModelSnapshot} Asset Incident</h4>
                  <p className="text-sm text-slate-600 italic font-medium leading-relaxed bg-slate-50/50 p-6 rounded-3xl border border-slate-100">"{c.faultDescription}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerHistory;
