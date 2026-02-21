
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { storageService } from '../../../services/storageService';
import { analyzeComplaint } from '../../../services/geminiService';
import { ComplaintStatus, Priority, Complaint, Customer, Product, Technician, CustomerType, AddressEntry } from '../../../types';
import { Store, User, Building2, Factory, Printer, Search, CheckCircle2, ChevronRight, X, Info, MapPin, Phone, ShieldAlert } from 'lucide-react';

const ComplaintLog: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerProducts, setCustomerProducts] = useState<Product[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [successComplaint, setSuccessComplaint] = useState<Complaint | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedTechnicianId, setSelectedTechnicianId] = useState('');
  const [faultDescription, setFaultDescription] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');

  useEffect(() => {
    setCustomers(storageService.getCustomers());
    setTechnicians(storageService.getTechnicians());
    const custId = searchParams.get('customerId');
    const prodId = searchParams.get('productId');
    if (custId) {
      const match = storageService.getCustomerById(custId);
      if (match) {
        setSelectedCustomer(match);
        if (prodId) setSelectedProductId(prodId);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    if (selectedCustomer) {
      setCustomerProducts(storageService.getProductsByCustomer(selectedCustomer.id));
      if (selectedCustomer.addresses.length > 0) setSelectedAddressId(selectedCustomer.addresses[0].id);
    }
  }, [selectedCustomer]);

  const handlePrint = (complaint: Complaint) => {
    const customer = storageService.getCustomerById(complaint.customerId);
    const product = storageService.getProductsByCustomer(complaint.customerId).find(p => p.id === complaint.productId);
    if (!customer) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `<html><head><title>IFS CRM Job Card</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-white p-10"><div class="max-w-4xl mx-auto border-8 border-slate-900 p-12"><div class="flex justify-between border-b-8 border-slate-900 pb-8 mb-8"><div><h1 class="text-6xl font-black italic">IFS CRM</h1><p class="uppercase font-black tracking-widest text-slate-400">Official Service Documentation</p></div><div class="text-right"><p class="text-4xl font-black text-indigo-600">${complaint.id}</p><p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">${new Date(complaint.createdAt).toLocaleString()}</p></div></div><div class="grid grid-cols-2 gap-10 mb-10"><div><p class="text-[10px] font-black uppercase bg-slate-900 text-white px-2 py-0.5 inline-block">Customer Type: ${complaint.customerTypeSnapshot}</p><p class="text-2xl font-black mt-2">${customer.name}</p><p class="text-sm font-bold text-slate-500 uppercase">C/o: ${customer.careOf || 'N/A'}</p><p class="text-lg font-bold text-indigo-600 mt-2">${customer.mobile} ${customer.secondaryPhone ? ` / ${customer.secondaryPhone}` : ''}</p></div><div><p class="text-[10px] font-black uppercase bg-indigo-600 text-white px-2 py-0.5 inline-block">Asset Details</p><p class="text-xl font-black mt-2">${product?.model || 'N/A'}</p><p class="text-sm font-bold text-slate-500 uppercase">S/N: ${product?.serialNumber || 'N/A'}</p><p class="text-[10px] font-bold text-slate-400 mt-1 uppercase">Dealer: ${product?.dealerName || 'Unknown'}</p></div></div><div class="mb-10 p-8 bg-slate-50 border-2 rounded-[2rem]"><p class="text-[10px] font-black uppercase text-slate-400 mb-2">Service Site Address</p><p class="text-sm font-black uppercase">${complaint.visitAddress.fullAddress}</p><p class="text-xs font-bold text-slate-400 uppercase mt-1">${complaint.visitAddress.area}, ${complaint.visitAddress.city}</p></div><div class="mb-10"><p class="text-[10px] font-black uppercase bg-rose-600 text-white px-2 py-0.5 inline-block">Complaint Description</p><p class="mt-4 p-8 bg-slate-50 border-2 rounded-[2rem] italic">"${complaint.faultDescription}"</p></div><div class="mt-24 border-t-2 pt-10 flex justify-between"><div class="text-center w-48 border-t border-slate-300 pt-2 text-[9px] font-black uppercase">Customer Signature</div><div class="text-center w-48 border-t border-slate-300 pt-2 text-[9px] font-black uppercase">Authorized Signature</div></div></div></body></html>`;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !selectedProductId) return;

    setLoading(true);
    try {
      const product = customerProducts.find(p => p.id === selectedProductId)!;
      const ticketId = storageService.generateTicketId();
      const analysis = await analyzeComplaint(faultDescription);
      const visitAddress = selectedCustomer.addresses.find(a => a.id === selectedAddressId)!;

      const newComplaint: Complaint = {
        id: ticketId, customerId: selectedCustomer.id, productId: selectedProductId,
        customerNameSnapshot: selectedCustomer.name, 
        customerTypeSnapshot: selectedCustomer.type,
        productModelSnapshot: product.model,
        phoneSnapshot: selectedCustomer.mobile,
        serialNumberSnapshot: product.serialNumber, faultDescription,
        visitAddress, status: ComplaintStatus.PENDING,
        priority: (analysis?.priority as Priority) || Priority.MEDIUM,
        assignedTechnicianId: selectedTechnicianId || undefined, createdAt: new Date().toISOString(),
      };

      storageService.saveComplaint(newComplaint);
      setSuccessComplaint(newComplaint);
    } catch (error) {
      alert('Error during registration.');
    } finally {
      setLoading(false);
    }
  };

  const getEntityIcon = (type: CustomerType) => {
    switch(type) {
      case CustomerType.WAREHOUSE: return <Factory size={20} />;
      case CustomerType.DEALER: return <Store size={20} />;
      case CustomerType.CORPORATE: return <Building2 size={20} />;
      default: return <User size={20} />;
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.mobile.includes(searchTerm) || 
    c.id.includes(searchTerm.toUpperCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="p-10 border-b bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black italic tracking-tight uppercase">Complaint Register</h2>
            <p className="text-xs text-slate-400 font-black uppercase tracking-[0.3em] mt-2">Generate New Support Ticket</p>
          </div>
          <ShieldAlert size={40} className="opacity-20" />
        </div>

        <form onSubmit={handleSubmit} className="p-12 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Customer Selection</label>
              {selectedCustomer ? (
                <div className={`p-6 rounded-3xl text-white flex flex-col gap-4 shadow-xl border border-white/20 transition-all ${
                  selectedCustomer.type === CustomerType.WAREHOUSE ? 'bg-slate-700' :
                  selectedCustomer.type === CustomerType.DEALER ? 'bg-indigo-600' :
                  selectedCustomer.type === CustomerType.CORPORATE ? 'bg-emerald-600' : 'bg-sky-600'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        {getEntityIcon(selectedCustomer.type)}
                      </div>
                      <div>
                        <p className="text-lg font-black leading-tight tracking-tight uppercase">{selectedCustomer.name}</p>
                        <p className="text-[9px] font-black uppercase tracking-widest opacity-70">ID: {selectedCustomer.id} • {selectedCustomer.type}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => {setSelectedCustomer(null); setSelectedProductId('');}} className="w-10 h-10 rounded-full hover:bg-white/20 flex items-center justify-center transition-all"><X size={18} /></button>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center gap-6">
                    <div className="flex items-center gap-2">
                       <Phone size={12} className="opacity-60"/>
                       <span className="text-[11px] font-black">{selectedCustomer.mobile}</span>
                    </div>
                    {selectedCustomer.secondaryPhone && (
                      <div className="flex items-center gap-2">
                        <Phone size={12} className="opacity-60"/>
                        <span className="text-[11px] font-black">{selectedCustomer.secondaryPhone}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <Search size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" placeholder="Lookup Name, ID or Mobile..." onFocus={() => setShowResults(true)} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-16 pr-8 py-5 rounded-3xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none font-black text-sm" />
                  
                  {showResults && searchTerm && (
                    <div className="absolute top-full left-0 right-0 mt-4 bg-white rounded-3xl shadow-2xl border border-slate-100 z-50 overflow-hidden max-h-64 overflow-y-auto">
                      {filteredCustomers.length > 0 ? filteredCustomers.map(c => (
                        <button key={c.id} onClick={() => {setSelectedCustomer(c); setShowResults(false);}} className="w-full p-4 flex items-center justify-between hover:bg-slate-50 text-left border-b border-slate-50 last:border-none">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">{getEntityIcon(c.type)}</div>
                            <div>
                              <p className="font-black text-sm uppercase">{c.name}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">{c.id} • {c.mobile}</p>
                            </div>
                          </div>
                          <ChevronRight size={16} className="text-slate-300" />
                        </button>
                      )) : (
                        <div className="p-8 text-center text-slate-400 font-black uppercase text-xs">No matching record found</div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Asset Information</label>
              <select required disabled={!selectedCustomer} value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} className="w-full px-8 py-5 rounded-3xl border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none font-black text-sm appearance-none disabled:opacity-40 transition-all">
                <option value="">{selectedCustomer ? '-- Select Linked Product --' : 'Awaiting Customer Identity'}</option>
                {customerProducts.map(p => <option key={p.id} value={p.id}>{p.category} - {p.model} ({p.serialNumber})</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Service Site Address</label>
            <div className="grid grid-cols-1 gap-4">
              {!selectedCustomer ? (
                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200 text-slate-300 text-center text-[10px] font-black uppercase tracking-widest">
                  Address selection will appear here after customer linkage
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedCustomer.addresses.map(addr => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`p-6 rounded-[2.5rem] text-left border-2 transition-all ${selectedAddressId === addr.id ? 'bg-sky-50 border-sky-500 shadow-xl scale-[1.02]' : 'bg-slate-50 border-slate-50 hover:border-slate-200'}`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <MapPin size={16} className={selectedAddressId === addr.id ? 'text-sky-500' : 'text-slate-400'}/>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${selectedAddressId === addr.id ? 'text-sky-600' : 'text-slate-500'}`}>{addr.label} Location</span>
                      </div>
                      <p className="text-xs font-black text-slate-800 uppercase leading-tight truncate">{addr.fullAddress}</p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">{addr.area}, {addr.city}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Complaint Description & Technical Remarks</label>
            <textarea required value={faultDescription} onChange={(e) => setFaultDescription(e.target.value)} rows={5} placeholder="Provide a detailed description of the reported issue..." className="w-full px-8 py-6 rounded-[2.5rem] border-2 border-slate-50 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none text-base font-medium leading-relaxed" />
          </div>

          <div className="flex justify-end pt-10">
            <button type="submit" disabled={loading || !selectedCustomer || !selectedProductId || !selectedAddressId} className="bg-slate-900 text-white px-20 py-6 rounded-[2.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-2xl hover:bg-black hover:scale-105 active:scale-95 transition-all flex items-center gap-4 disabled:opacity-50 disabled:scale-100">
              {loading ? <i className="fas fa-spinner fa-spin"></i> : <CheckCircle2 size={20} className="text-emerald-400" />}
              Generate Support Ticket
            </button>
          </div>
        </form>
      </div>

      {successComplaint && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-8 animate-in fade-in duration-300">
          <div className="bg-white p-16 rounded-[4rem] shadow-2xl text-center space-y-10 max-w-lg w-full relative animate-in zoom-in-95 duration-500">
            <div className="w-32 h-32 bg-emerald-500 rounded-full flex items-center justify-center text-white text-5xl mx-auto shadow-2xl shadow-emerald-200 border-8 border-white">
              <CheckCircle2 size={64} />
            </div>
            <div className="space-y-3">
              <h3 className="text-4xl font-black text-slate-900 italic tracking-tighter uppercase leading-none">Ticket Issued</h3>
              <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">Origin: {successComplaint.customerTypeSnapshot} Registry</p>
            </div>
            <div className="text-7xl font-black text-indigo-600 tracking-tighter bg-indigo-50 py-10 rounded-[2.5rem] shadow-inner border-2 border-indigo-100">
              {successComplaint.id.split('-')[1]}
            </div>
            <div className="flex flex-col gap-4 pt-4">
              <button onClick={() => handlePrint(successComplaint)} className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-black hover:scale-105 transition-all">
                <Printer size={20} /> Print Official Job Card
              </button>
              <button onClick={() => { setSuccessComplaint(null); setFaultDescription(''); setSelectedCustomer(null); }} className="w-full py-6 bg-slate-100 text-slate-500 rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplaintLog;
