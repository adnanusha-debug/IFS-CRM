
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { storageService } from '../../../services/storageService';
import { Customer, AddressEntry, CustomerType } from '../../../types';
import { locationData } from '../../../data/pakistanLocations';
import { Store, User, Building2, Factory, ArrowRight, Phone, Tag, UserSquare2, Search, Info, Plus, Trash2 } from 'lucide-react';

const CustomerMaster: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isEditMode, setIsEditMode] = useState(false);
  const [existingId, setExistingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({ 
    type: CustomerType.END_USER,
    name: '', 
    careOf: '',
    shopReference: '', 
    contactPerson: '',
    phone: '', 
    mobile: '',
    secondaryPhone: ''
  });

  const [addresses, setAddresses] = useState<Omit<AddressEntry, 'id'>[]>([
    { label: 'Primary', fullAddress: '', province: '', city: '', area: '' }
  ]);

  useEffect(() => {
    const prefill = searchParams.get('prefill');
    if (prefill) {
      setFormData(prev => ({ ...prev, mobile: prefill }));
      checkExistingCustomer(prefill);
    }
  }, [searchParams]);

  const checkExistingCustomer = (mobile: string) => {
    const customers = storageService.getCustomers();
    const match = customers.find(c => c.mobile === mobile || c.phone === mobile || c.secondaryPhone === mobile);
    if (match) {
      setIsEditMode(true);
      setExistingId(match.id);
      setFormData({
        type: match.type,
        name: match.name,
        careOf: match.careOf || '',
        shopReference: match.shopReference || '',
        contactPerson: match.contactPerson || '',
        phone: match.phone,
        mobile: match.mobile,
        secondaryPhone: match.secondaryPhone || ''
      });
      setAddresses(match.addresses.map(({ id, ...rest }) => rest));
    } else {
      setIsEditMode(false);
      setExistingId(null);
    }
  };

  const handleBaseChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'mobile' && value.length >= 10) {
      checkExistingCustomer(value);
    }
  };

  const handleAddressChange = (index: number, field: string, value: string) => {
    setAddresses(prev => {
      const next = [...prev];
      const updated = { ...next[index], [field]: value };
      if (field === 'province') { updated.city = ''; updated.area = ''; }
      if (field === 'city') { updated.area = ''; }
      next[index] = updated;
      return next;
    });
  };

  const addAddress = () => {
    setAddresses([...addresses, { label: 'Additional', fullAddress: '', province: '', city: '', area: '' }]);
  };

  const removeAddress = (index: number) => {
    if (addresses.length > 1) {
      setAddresses(addresses.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAddresses: AddressEntry[] = addresses.map((addr, idx) => ({
      ...addr,
      id: `ADDR-${Date.now()}-${idx}`
    }));

    if (isEditMode && existingId) {
      const updatedCustomer: Customer = {
        ...formData,
        id: existingId,
        addresses: finalAddresses,
        createdAt: new Date().toISOString() // Or keep original
      };
      storageService.updateCustomer(updatedCustomer);
      navigate(`/products?customerId=${updatedCustomer.id}`);
    } else {
      const newCustomer: Customer = {
        ...formData,
        id: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
        addresses: finalAddresses,
        createdAt: new Date().toISOString()
      };
      storageService.saveCustomer(newCustomer);
      navigate(`/products?customerId=${newCustomer.id}`);
    }
  };

  const entityConfigs = {
    [CustomerType.WAREHOUSE]: { icon: Factory, color: 'bg-slate-800', label: 'Warehouse / Storage' },
    [CustomerType.DEALER]: { icon: Store, color: 'bg-indigo-600', label: 'Authorized Dealer' },
    [CustomerType.CORPORATE]: { icon: Building2, color: 'bg-emerald-600', label: 'Corporate Client' },
    [CustomerType.END_USER]: { icon: User, color: 'bg-sky-500', label: 'Individual Customer' },
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="p-10 border-b bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black italic tracking-tight uppercase">
              {isEditMode ? 'Update Profile' : 'Customer Register'}
            </h2>
            <p className="text-xs text-slate-400 font-black uppercase tracking-[0.3em] mt-2">
              {isEditMode ? `ID: ${existingId}` : 'New Customer Record Entry'}
            </p>
          </div>
          <div className="flex gap-2">
            {Object.values(CustomerType).map((type) => {
              const Config = entityConfigs[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type }))}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all border-2 ${formData.type === type ? 'bg-white border-white text-slate-900 shadow-xl' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                >
                  <Config.icon size={20} />
                  <span className="text-[8px] font-black uppercase">{type}</span>
                </button>
              );
            })}
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-12 space-y-12">
          {isEditMode && (
            <div className="bg-amber-50 border-2 border-amber-100 p-6 rounded-[2rem] flex items-center gap-4 text-amber-800">
               <Info size={24}/>
               <p className="text-xs font-black uppercase tracking-widest">Customer already registered. Any changes will update their profile.</p>
            </div>
          )}

          <div className={`p-6 rounded-[2rem] ${entityConfigs[formData.type].color} text-white flex items-center gap-6 shadow-xl`}>
             <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                {React.createElement(entityConfigs[formData.type].icon, { size: 32 })}
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Category Selection</p>
                <h3 className="text-2xl font-black italic">{entityConfigs[formData.type].label}</h3>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative">
                <UserSquare2 size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" />
                <input required name="name" value={formData.name} onChange={handleBaseChange} className="w-full pl-14 pr-6 py-4 rounded-2xl border-2 border-slate-50 focus:border-indigo-500 bg-slate-50 focus:bg-white outline-none text-sm font-black transition-all" placeholder="Full Customer Name" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">C/o (Care of)</label>
              <div className="relative">
                <User size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" />
                <input name="careOf" value={formData.careOf} onChange={handleBaseChange} className="w-full pl-14 pr-6 py-4 rounded-2xl border-2 border-slate-50 focus:border-indigo-500 bg-slate-50 focus:bg-white outline-none text-sm font-black transition-all" placeholder="Guardian / Reference Name" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Primary Mobile (Searchable)</label>
              <div className="relative">
                <Phone size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" />
                <input required name="mobile" value={formData.mobile} onChange={handleBaseChange} className="w-full pl-14 pr-6 py-4 rounded-2xl border-2 border-slate-50 focus:border-indigo-500 bg-slate-50 focus:bg-white outline-none text-sm font-black transition-all" placeholder="0300-XXXXXXX" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secondary Contact</label>
              <div className="relative">
                <Phone size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" />
                <input name="secondaryPhone" value={formData.secondaryPhone} onChange={handleBaseChange} className="w-full pl-14 pr-6 py-4 rounded-2xl border-2 border-slate-50 focus:border-indigo-500 bg-slate-50 focus:bg-white outline-none text-sm font-black transition-all" placeholder="Optional Number" />
              </div>
            </div>

            {(formData.type === CustomerType.DEALER || formData.type === CustomerType.CORPORATE) && (
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Business Ref</label>
                <div className="relative">
                  <Tag size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input required name="shopReference" value={formData.shopReference} onChange={handleBaseChange} className="w-full pl-14 pr-6 py-4 rounded-2xl border-2 border-slate-50 focus:border-indigo-500 bg-slate-50 focus:bg-white outline-none text-sm font-black transition-all" placeholder="Business / Shop Code" />
                </div>
              </div>
            )}
          </div>

          <div className="pt-10 border-t border-slate-100">
            <div className="flex justify-between items-center mb-8">
               <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.3em]">Address Portfolio</h3>
               <button type="button" onClick={addAddress} className="flex items-center gap-2 px-4 py-2 bg-sky-50 text-sky-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-sky-100 transition-all">
                  <Plus size={14}/> Add New Address
               </button>
            </div>
            <div className="space-y-6">
              {addresses.map((addr, index) => (
                <div key={index} className="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 space-y-8 relative group">
                  {addresses.length > 1 && (
                    <button type="button" onClick={() => removeAddress(index)} className="absolute top-6 right-6 text-rose-400 hover:text-rose-600 p-2"><Trash2 size={18}/></button>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase">Label</label>
                      <input required value={addr.label} onChange={(e) => handleAddressChange(index, 'label', e.target.value)} className="w-full px-5 py-3 rounded-xl border-2 border-white focus:border-indigo-500 outline-none text-[11px] font-black bg-white" placeholder="Home, Office..." />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase">Province</label>
                      <select required value={addr.province} onChange={(e) => handleAddressChange(index, 'province', e.target.value)} className="w-full px-5 py-3 rounded-xl border-2 border-white focus:border-indigo-500 outline-none text-[11px] font-black bg-white appearance-none">
                        <option value="">Select Province</option>
                        {Object.keys(locationData).map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase">City</label>
                      <select required value={addr.city} disabled={!addr.province} onChange={(e) => handleAddressChange(index, 'city', e.target.value)} className="w-full px-5 py-3 rounded-xl border-2 border-white focus:border-indigo-500 outline-none text-[11px] font-black bg-white disabled:opacity-50 appearance-none">
                        <option value="">Select City</option>
                        {addr.province && Object.keys(locationData[addr.province]).map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase">Area / Sector</label>
                      <select required value={addr.area} disabled={!addr.city} onChange={(e) => handleAddressChange(index, 'area', e.target.value)} className="w-full px-5 py-3 rounded-xl border-2 border-white focus:border-indigo-500 outline-none text-[11px] font-black bg-white disabled:opacity-50 appearance-none">
                        <option value="">Select Area</option>
                        {addr.province && addr.city && locationData[addr.province][addr.city].map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase">Detailed Address</label>
                    <input required value={addr.fullAddress} onChange={(e) => handleAddressChange(index, 'fullAddress', e.target.value)} className="w-full px-6 py-4 rounded-xl border-2 border-white focus:border-indigo-500 outline-none text-sm font-black bg-white" placeholder="Street, House No, Landmark..." />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-10">
            <button type="submit" className="bg-slate-900 text-white px-16 py-6 rounded-[2.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl hover:bg-black hover:scale-105 active:scale-95 transition-all flex items-center gap-4">
              {isEditMode ? 'Update & Proceed' : 'Register & Proceed'} <ArrowRight size={20} className="text-sky-400" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerMaster;
