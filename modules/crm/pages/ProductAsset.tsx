
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { storageService } from '../../../services/storageService';
import { Customer, Product, ProductType } from '../../../types';
import { MZEE_PRODUCTS } from '../../../data/mzeeProducts';
import { Search, Box, Calendar, Store, Info, UserCheck, ArrowRight, Shield } from 'lucide-react';

const ProductAsset: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [foundCustomer, setFoundCustomer] = useState<Customer | null>(null);
  const [customerLookup, setCustomerLookup] = useState('');
  
  const [formData, setFormData] = useState({ 
    category: '' as ProductType | '',
    model: '', 
    serialNumber: '', 
    purchaseDate: new Date().toISOString().split('T')[0], 
    dealerName: '' 
  });

  const [availableModels, setAvailableModels] = useState<string[]>([]);

  useEffect(() => {
    const custId = searchParams.get('customerId');
    if (custId) {
      const match = storageService.getCustomerById(custId);
      if (match) setFoundCustomer(match);
    }
  }, [searchParams]);

  useEffect(() => {
    if (formData.category && formData.category !== ProductType.OTHER) {
      setAvailableModels(MZEE_PRODUCTS[formData.category as string] || []);
    } else {
      setAvailableModels([]);
    }
  }, [formData.category]);

  const handleLookup = () => {
    const customers = storageService.getCustomers();
    const match = customers.find(c => c.id === customerLookup || c.mobile === customerLookup);
    if (match) {
      setFoundCustomer(match);
    } else {
      alert("Customer record not found. Please register first.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundCustomer || !formData.category) return;

    const newProduct: Product = {
      id: `PROD-${Date.now()}`,
      customerId: foundCustomer.id,
      category: formData.category as ProductType,
      name: formData.category as string,
      model: formData.model,
      serialNumber: formData.serialNumber || 'N/A', // Flexible Serial Number
      purchaseDate: formData.purchaseDate,
      dealerName: formData.dealerName
    };
    storageService.saveProduct(newProduct);
    navigate(`/log?customerId=${foundCustomer.id}&productId=${newProduct.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="p-10 border-b bg-indigo-600 text-white flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black italic tracking-tight uppercase">Product Entry</h2>
            <p className="text-xs text-indigo-200 font-black uppercase tracking-[0.3em] mt-2">Asset Lifecycle Registration</p>
          </div>
          <Box size={40} className="opacity-20" />
        </div>

        {!foundCustomer ? (
          <div className="p-12 space-y-6">
            <div className="flex items-center gap-4 p-6 bg-amber-50 rounded-3xl border border-amber-100 text-amber-700">
               <Info size={24}/>
               <p className="text-xs font-black uppercase tracking-widest leading-relaxed">Please link a customer to this product. Enter Mobile or Customer ID to search.</p>
            </div>
            <div className="flex gap-4">
               <div className="relative flex-1">
                  <Search size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300"/>
                  <input value={customerLookup} onChange={e => setCustomerLookup(e.target.value)} className="w-full pl-16 pr-6 py-5 rounded-[2rem] border-2 border-slate-100 outline-none focus:border-indigo-500 font-black" placeholder="CUST-XXXX or 03XX..." />
               </div>
               <button onClick={handleLookup} className="px-10 py-5 bg-indigo-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-xl hover:bg-indigo-700 transition-all">Link Entity</button>
            </div>
            <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">OR</p>
            <button onClick={() => navigate('/customers')} className="w-full py-5 bg-slate-100 text-slate-500 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-3">
               <ArrowRight size={16}/> Register New Customer First
            </button>
          </div>
        ) : (
          <div className="p-8 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100">
                <UserCheck size={28} />
              </div>
              <div>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Active Customer Dossier</p>
                <h4 className="text-xl font-black text-indigo-900 leading-tight">{foundCustomer.name}</h4>
                <p className="text-xs text-indigo-500 font-bold uppercase mt-0.5 tracking-tighter">{foundCustomer.id} • {foundCustomer.mobile}</p>
              </div>
            </div>
            <button onClick={() => setFoundCustomer(null)} className="text-[10px] font-black text-indigo-400 uppercase underline">Change Customer</button>
          </div>
        )}

        {foundCustomer && (
          <form onSubmit={handleSubmit} className="p-12 space-y-10 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Category</label>
                <select 
                  required 
                  name="category" 
                  value={formData.category} 
                  onChange={handleChange} 
                  className="w-full px-8 py-5 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none text-sm font-black transition-all appearance-none"
                >
                  <option value="">-- Select Category --</option>
                  {Object.values(ProductType).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Model Selection</label>
                {availableModels.length > 0 ? (
                  <select 
                    required 
                    name="model" 
                    value={formData.model} 
                    onChange={handleChange} 
                    className="w-full px-8 py-5 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none text-sm font-black transition-all appearance-none"
                  >
                    <option value="">-- Select Model --</option>
                    {availableModels.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                    <option value="Manual Entry">-- Manual Entry --</option>
                  </select>
                ) : (
                  <input 
                    required 
                    name="model" 
                    value={formData.model} 
                    onChange={handleChange} 
                    className="w-full px-8 py-5 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none text-sm font-black transition-all" 
                    placeholder="Enter Technical Model" 
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Serial Number</label>
                  <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest bg-amber-50 px-2 py-0.5 rounded">Optional</span>
                </div>
                <div className="relative">
                   <Shield size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300"/>
                   <input name="serialNumber" value={formData.serialNumber} onChange={handleChange} className="w-full pl-14 pr-8 py-5 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none text-sm font-mono font-black transition-all" placeholder="Enter if known..." />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">D.O.P (Purchase Date)</label>
                <div className="relative">
                   <Calendar size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300"/>
                   <input required type="date" name="purchaseDate" value={formData.purchaseDate} onChange={handleChange} className="w-full pl-14 pr-8 py-5 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none text-sm font-black transition-all" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Purchased From (Dealer)</label>
              <div className="relative">
                 <Store size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300"/>
                 <input required name="dealerName" value={formData.dealerName} onChange={handleChange} className="w-full pl-14 pr-8 py-5 rounded-2xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none text-sm font-black transition-all" placeholder="Dealer / Showroom Name" />
              </div>
            </div>

            <div className="flex justify-end pt-10">
              <button type="submit" className="bg-indigo-600 text-white px-16 py-6 rounded-[2.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all">
                Link Asset & Open Ticket <ArrowRight size={20} className="text-sky-400 ml-2" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProductAsset;
