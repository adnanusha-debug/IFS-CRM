
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useData } from '../../../context/DataContext';
import { Complaint, ComplaintStatus, TechReport, PRODUCT_REPAIR_PARTS, PRODUCT_REPLACEMENT_PARTS, ProductType, UnitType, ThemeType, Priority, PartSource } from '../../../types';
import { MZEE_PRODUCTS } from '../../../data/mzeeProducts';
import StatusBadge from '../../../components/StatusBadge';
import { technicalizeSpeech } from '../../../services/geminiService';
import { 
  X, Camera, Loader2, MapPin, ChevronRight, Mic, MicOff, 
  User, Package, Phone, Navigation, Trash2, Box, RefreshCw, Hammer,
  Sun, Moon, MessageSquare, Cloud, ChevronDown, Landmark, ShieldCheck, Activity,
  PenTool, Eraser, Filter, Calendar, SlidersHorizontal
} from 'lucide-react';

const compressImage = (base64Str: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 1000;
      const MAX_HEIGHT = 1000;
      let width = img.width;
      let height = img.height;
      if (width > height) { if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; } }
      else { if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; } }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.5));
    };
  });
};

const MultiSelectBox = ({ label, options, selected, onChange, icon: Icon, colorClass }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);
  return (
    <div className="relative w-full" ref={ref}>
      <button type="button" onClick={() => setIsOpen(!isOpen)} className={`w-full flex items-center justify-between p-3 bg-white border-2 rounded-xl text-[9px] font-black uppercase transition-all shadow-inner ${selected.length > 0 ? 'border-sky-50 text-sky-700' : 'border-slate-200 text-slate-400'}`}>
        <div className="flex items-center gap-2 pr-2 truncate"><Icon size={12} className={colorClass} /><span className="truncate">{selected.length === 0 ? label : selected.join(', ')}</span></div>
        <ChevronDown size={12} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 w-full bg-white border-2 border-slate-100 rounded-2xl shadow-2xl z-[100] p-2 animate-in slide-in-from-bottom-2">
          <div className="max-h-52 overflow-y-auto custom-sidebar-scrollbar space-y-1">
            {options.map((opt: string) => (
              <label key={opt} className="flex items-center gap-3 p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer group">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-sky-600" checked={selected.includes(opt)} onChange={() => {
                    const next = selected.includes(opt) ? selected.filter((s: any) => s !== opt) : [...selected, opt];
                    onChange(next);
                  }} />
                <span className={`text-[9px] font-black uppercase ${selected.includes(opt) ? 'text-sky-600' : 'text-slate-500'}`}>{opt}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const ImageZoomModal = ({ url, onClose }: { url: string, onClose: () => void }) => (
  <div className="fixed inset-0 z-[3000] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in" onClick={onClose}>
     <button className="absolute top-8 right-8 text-white p-4 bg-white/10 rounded-full hover:bg-white/20 z-10"><X size={32}/></button>
     <div className="relative max-w-full max-h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
        <img src={url} className="max-w-[95vw] max-h-[95vh] object-contain rounded-xl shadow-2xl" alt="zoomed evidence"/>
     </div>
  </div>
);

export default function TechnicianPortal() {
  const { currentUser, complaints, dealers, submitTechReport, updateComplaintStatus, updateComplaintDetails, setTheme, currentTheme, isOnline } = useData();
  const [activeJob, setActiveJob] = useState<Complaint | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mainNote, setMainNote] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ComplaintStatus>(ComplaintStatus.PENDING);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);
  
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const filterRef = useRef<HTMLDivElement>(null);

  const [repairedParts, setRepairedParts] = useState<string[]>([]);
  const [replacedParts, setReplacedParts] = useState<string[]>([]);
  const [partSource, setPartSource] = useState<PartSource>(PartSource.SERVICE_CENTER);
  const [isWarrantyReplacement, setIsWarrantyReplacement] = useState(false);

  const [unitData, setUnitData] = useState({ 
    productType: ProductType.AC,
    modelNumber: '', serialNumber: '', indoorSerial: '', outdoorSerial: '', purchaseDate: '', unitType: UnitType.CUSTOMER_UNIT, dealerName: '',
    serviceCharges: 0, bodyPartsCharges: 0, liftingCharges: 0, visitCharges: 0, logisticsCharges: 0, slipNo: ''
  });

  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const startDrawing = (e: any) => {
    setIsDrawing(true);
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000000';
  };

  const draw = (e: any) => {
    if (!isDrawing) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);
  const clearSignature = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<any[]>([]);

  const isDark = currentTheme === ThemeType.DARK;

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-US'; 
      recognitionRef.current.onresult = async (event: any) => {
        const transcript = event.results[0][0].transcript;
        setAiProcessing(true);
        const structured = await technicalizeSpeech(transcript);
        setMainNote(prev => prev ? `${prev} ${structured}` : structured);
        setAiProcessing(false);
      };
      recognitionRef.current.onerror = () => setIsRecording(false);
    }
  }, []);

  const toggleRecording = async () => {
    if (isRecording) { recognitionRef.current?.stop(); mediaRecorderRef.current?.stop(); setIsRecording(false); }
    else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];
        mediaRecorderRef.current.ondataavailable = (e: any) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
        mediaRecorderRef.current.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => setAudioBase64(reader.result as string);
          reader.readAsDataURL(audioBlob);
          stream.getTracks().forEach(track => track.stop());
        };
        mediaRecorderRef.current.start();
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (err) { alert("Microphone access denied."); }
    }
  };

  useEffect(() => {
    if (activeJob) {
      const existingPhotos = [
        ...(activeJob.techReport?.additionalImages || []),
        ...(activeJob.images || [])
      ];
      setMainNote(''); 
      setPhotos(Array.from(new Set(existingPhotos))); 
      setRepairedParts(activeJob.techReport?.repairedParts || []); 
      setReplacedParts(activeJob.techReport?.replacedParts || []); 
      setAudioBase64(null);
      setSelectedStatus(activeJob.status);
      setPartSource(activeJob.techReport?.partSource || PartSource.SERVICE_CENTER);
      setIsWarrantyReplacement(activeJob.techReport?.isWarrantyReplacement || false);
      setUnitData({ 
        productType: activeJob.productType || ProductType.AC,
        modelNumber: activeJob.modelNumber || '', 
        serialNumber: activeJob.serialNumber || '', 
        indoorSerial: activeJob.indoorSerial || '',
        outdoorSerial: activeJob.outdoorSerial || '',
        purchaseDate: activeJob.purchaseDate || '', 
        unitType: activeJob.unitType || UnitType.CUSTOMER_UNIT,
        dealerName: activeJob.dealerName || '',
        serviceCharges: activeJob.serviceCharges || 0,
        bodyPartsCharges: activeJob.bodyPartsCharges || 0,
        liftingCharges: activeJob.liftingCharges || 0,
        visitCharges: activeJob.visitCharges || 0,
        logisticsCharges: activeJob.logisticsCharges || 0,
        slipNo: activeJob.slipNo || ''
      });
      setTimeout(() => {
        if (sigCanvasRef.current) {
          sigCanvasRef.current.width = sigCanvasRef.current.offsetWidth;
          sigCanvasRef.current.height = sigCanvasRef.current.offsetHeight;
          clearSignature();
        }
      }, 500);
    }
  }, [activeJob?.id]);

  useEffect(() => {
    const repStr = repairedParts.length > 0 ? `FIXED: ${repairedParts.join(', ')}. ` : '';
    const partStr = replacedParts.length > 0 ? `REPLACED: ${replacedParts.join(', ')}. ` : '';
    const finalAuto = (repStr + partStr).toUpperCase();
    if (finalAuto) {
      setMainNote(prev => {
        const cleanPrev = prev.split('FIXED:')[0].split('REPLACED:')[0].trim();
        return cleanPrev ? `${cleanPrev} ${finalAuto}` : finalAuto;
      });
    }
  }, [repairedParts, replacedParts]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files; if (!files) return;
    const remainingSlots = 12 - photos.length;
    const filesToUpload = Array.from(files).slice(0, remainingSlots);
    for (const file of filesToUpload) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string);
        setPhotos(prev => [...prev, compressed].slice(0, 12));
      };
      reader.readAsDataURL(file as Blob);
    }
  };

  const handleMasterSubmit = async () => {
    if (!activeJob) return;
    setIsSubmitting(true);
    try {
      const sigData = sigCanvasRef.current?.toDataURL();
      const totalBill = (Number(unitData.serviceCharges) + Number(unitData.bodyPartsCharges) + Number(unitData.liftingCharges) + Number(unitData.visitCharges) + Number(unitData.logisticsCharges));
      const report: TechReport = {
        remarks: mainNote.toUpperCase(), 
        selectedFaults: [...repairedParts, ...replacedParts],
        repairedParts, replacedParts, partSource,
        isWarrantyReplacement,
        indoorSerial: unitData.indoorSerial, outdoorSerial: unitData.outdoorSerial,
        dealerName: unitData.dealerName,
        totalCollected: totalBill,
        slipNo: unitData.slipNo,
        additionalImages: photos, 
        audioData: audioBase64 || undefined,
        customerSignature: sigData
      };
      const finalUnitUpdate = {
        ...unitData,
        serviceCharges: Number(unitData.serviceCharges),
        bodyPartsCharges: Number(unitData.bodyPartsCharges),
        liftingCharges: Number(unitData.liftingCharges),
        visitCharges: Number(unitData.visitCharges),
        logisticsCharges: Number(unitData.logisticsCharges),
        slipNo: unitData.slipNo.toUpperCase()
      };
      if (selectedStatus === ComplaintStatus.WORK_DONE) {
        await submitTechReport(activeJob.id, report, finalUnitUpdate);
      } else {
        await updateComplaintDetails(activeJob.id, { ...finalUnitUpdate, oldRemarks: mainNote.toUpperCase() });
        await updateComplaintStatus(activeJob.id, selectedStatus, mainNote.toUpperCase(), photos, audioBase64);
      }
      alert("Service record updated successfully.");
      setActiveJob(null);
    } finally { setIsSubmitting(false); }
  };

  const allRelevantJobs = useMemo(() => {
    return (complaints || []).filter(c => c.assignedTechnicianId === currentUser?.id);
  }, [complaints, currentUser]);

  const filteredJobs = useMemo(() => {
    return allRelevantJobs.filter(j => {
      if (filterStatus.length === 0 && [ComplaintStatus.CLOSED, ComplaintStatus.CANCELLED, ComplaintStatus.VERIFIED, ComplaintStatus.COMPLETED].includes(j.status)) return false;
      if (filterStatus.length > 0 && !filterStatus.includes(j.status)) return false;
      
      const jobTime = new Date(j.createdAt).getTime();
      if (startDate) {
        const s = new Date(startDate).setHours(0,0,0,0);
        if (jobTime < s) return false;
      }
      if (endDate) {
        const e = new Date(endDate).setHours(23,59,59,999);
        if (jobTime > e) return false;
      }
      return true;
    }).sort((a, b) => {
       const pOrder: Record<string, number> = { [Priority.HIGH]: 0, [Priority.MEDIUM]: 1, [Priority.LOW]: 2 };
       if (a.status === ComplaintStatus.REMINDER && b.status !== ComplaintStatus.REMINDER) return -1;
       if (a.status !== ComplaintStatus.REMINDER && b.status === ComplaintStatus.REMINDER) return 1;
       const diff = pOrder[a.priority] - pOrder[b.priority];
       if (diff !== 0) return diff;
       return parseInt(b.id.replace('IFS-', '')) - parseInt(a.id.replace('IFS-', ''));
    });
  }, [allRelevantJobs, filterStatus, startDate, endDate]);

  const repairOptions = useMemo(() => [...(PRODUCT_REPAIR_PARTS[unitData.productType] || [])], [unitData.productType]);
  const replacementOptions = useMemo(() => [...(PRODUCT_REPLACEMENT_PARTS[unitData.productType] || [])], [unitData.productType]);
  const availableModels = useMemo(() => MZEE_PRODUCTS[unitData.productType] || [], [unitData.productType]);

  const lastRemarkData = useMemo(() => {
    if (!activeJob) return null;
    const allLogs = activeJob.logs || [];
    const userLogs = allLogs.filter(l => {
      const rem = (l.remarks || '').trim().toUpperCase();
      return rem && !['ADMIN TERMINAL UPDATE', 'ADMIN STATUS UPDATE', 'ADMIN FIELD RE-ASSIGNMENT', 'REGISTRY SYNC', 'BULK CREATED', 'CREATED'].includes(rem);
    });
    const latest = [...userLogs].reverse()[0];
    if (!latest) return { text: activeJob.oldRemarks || 'New service request.', time: activeJob.createdAt, status: activeJob.status };
    return { text: latest.remarks, time: latest.timestamp, status: latest.action };
  }, [activeJob]);

  if (!activeJob) {
    return (
      <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
        <header className="bg-[#0f172a] text-white px-5 py-4 flex justify-between items-center shrink-0 shadow-lg relative z-[200]">
           <div className="flex items-center gap-3">
             <div>
               <h1 className="text-lg font-black uppercase tracking-tight leading-none italic">Technician Hub</h1>
               <p className="text-[8px] font-bold text-sky-400 uppercase tracking-widest mt-1">{currentUser?.name}</p>
             </div>
           </div>
           
           <div className="flex items-center gap-3" ref={filterRef}>
             <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)} 
              className={`p-2.5 rounded-xl transition-all flex items-center gap-2 border-2 ${isFilterOpen || filterStatus.length > 0 || startDate ? 'bg-sky-500 border-sky-400 text-white' : 'bg-white/10 border-transparent text-slate-400'}`}
             >
               <SlidersHorizontal size={18}/>
               {(filterStatus.length > 0 || startDate) && <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>}
             </button>
             <button onClick={() => setTheme(isDark ? ThemeType.MZEE : ThemeType.DARK)} className="p-2.5 bg-white/10 rounded-xl text-slate-400">
               {isDark ? <Sun size={18}/> : <Moon size={18}/>}
             </button>

             {isFilterOpen && (
               <div className="absolute top-full right-4 mt-2 w-72 bg-white rounded-[2rem] shadow-2xl border-2 border-slate-100 p-6 z-[300] animate-in slide-in-from-top-2">
                 <div className="space-y-6">
                    <div className="space-y-3">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Activity size={10}/> Filter Job Status</p>
                      <div className="flex flex-wrap gap-1.5">
                        {[ComplaintStatus.PENDING, ComplaintStatus.IN_PROCESS, ComplaintStatus.WORK_DONE, ComplaintStatus.ON_ROOT, ComplaintStatus.PART_REQUIRED, ComplaintStatus.HOUSE_CLOSED].map(s => (
                          <button 
                            key={s} 
                            onClick={() => setFilterStatus(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])}
                            className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase transition-all ${filterStatus.includes(s) ? 'bg-sky-500 text-white' : 'bg-slate-50 text-slate-400'}`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 border-t pt-4">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Calendar size={10}/> Date Timeline</p>
                      <div className="grid grid-cols-1 gap-2">
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-slate-50 p-2.5 rounded-xl text-[10px] font-black outline-none border-none" />
                        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-slate-50 p-2.5 rounded-xl text-[10px] font-black outline-none border-none" />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button onClick={() => { setFilterStatus([]); setStartDate(''); setEndDate(''); }} className="flex-1 py-3 bg-slate-100 text-slate-400 rounded-xl text-[9px] font-black uppercase">Clear All</button>
                      <button onClick={() => setIsFilterOpen(false)} className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase">Apply</button>
                    </div>
                 </div>
               </div>
             )}
           </div>
        </header>

        <div className="flex-1 overflow-y-auto px-3 py-4 custom-sidebar-scrollbar pb-32">
          <div className="space-y-3">
            {filteredJobs.map(j => (
              <div key={j.id} onClick={() => setActiveJob(j)} className={`bg-white rounded-[1.8rem] p-4 shadow-md border-2 active:scale-[0.98] transition-all flex items-center gap-4 cursor-pointer relative overflow-hidden ${j.status === ComplaintStatus.REMINDER ? 'border-rose-600 bg-rose-50/20 ring-4 ring-rose-200' : j.priority === Priority.HIGH ? 'border-rose-500/50 bg-rose-50/10' : 'border-slate-100'}`}>
                 <div className="flex flex-col items-center justify-center shrink-0 border-r border-slate-100 pr-3"><span className={`font-black text-xs font-mono ${j.status === ComplaintStatus.REMINDER ? 'text-rose-600' : 'text-blue-600'}`}>#{j.id.replace('IFS-', '')}</span><div className="bg-slate-50 p-1.5 rounded-lg text-slate-400 mt-1"><Package size={14}/></div></div>
                 <div className="flex-1 min-w-0"><h3 className="text-[13px] font-black text-slate-900 uppercase truncate tracking-tight">{j.customerNameSnapshot}</h3><div className="flex items-center gap-1.5 text-slate-400"><Box size={10} className="text-sky-500"/><span className="text-[9px] font-black uppercase truncate">{j.productType} • {j.modelNumber}</span></div></div>
                 <div className="shrink-0 flex flex-col items-end gap-1"><StatusBadge status={j.status} /><ChevronRight size={14} className="text-slate-300"/></div>
              </div>
            ))}
            {filteredJobs.length === 0 && <div className="py-20 text-center text-slate-300 font-black uppercase tracking-widest flex flex-col items-center gap-4"><SlidersHorizontal size={40} className="opacity-20"/><p>No Assigned Jobs Found</p></div>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {zoomUrl && <ImageZoomModal url={zoomUrl} onClose={() => setZoomUrl(null)} />}
      <header className="bg-white border-b p-4 sticky top-0 z-50 flex items-center justify-between shadow-md shrink-0">
        <button onClick={() => setActiveJob(null)} className="p-2 bg-slate-50 rounded-xl text-slate-400"><X size={20}/></button>
        <div className="text-center">
           <h3 className="text-[20px] font-black text-blue-600 uppercase tracking-tighter leading-none italic uppercase">Job Record: {activeJob.id}</h3>
        </div>
        <div className={isOnline ? 'text-emerald-500' : 'text-rose-500 animate-pulse'}><Cloud size={18}/></div>
      </header>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-4 custom-sidebar-scrollbar pb-40">
        <section className="bg-white rounded-[1.5rem] p-4 shadow shadow-slate-200 border-2 border-slate-100 space-y-3">
           <div className="flex items-center gap-2 text-sky-600 font-black text-[8px] uppercase tracking-widest border-b border-slate-50 pb-1.5">
              <User size={12}/> CUSTOMER DOSSIER
           </div>
           <div className="flex justify-between items-start">
              <div>
                 <p className="text-base font-black text-slate-900 uppercase leading-none">{activeJob.customerNameSnapshot}</p>
                 <div className="flex items-center gap-1.5 mt-1.5">
                    <Phone size={10} className="text-emerald-500"/>
                    <a href={`tel:${activeJob.phoneSnapshot}`} className="text-[14px] font-black text-sky-600 underline tracking-tighter">{activeJob.phoneSnapshot}</a>
                 </div>
              </div>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activeJob.visitAddress.fullAddress}, ${activeJob.visitAddress.area}, ${activeJob.visitAddress.city}`)}`} target="_blank" rel="noreferrer" className="bg-slate-900 text-white p-3 rounded-xl shadow-lg active:scale-95 transition-all">
                 <Navigation size={18} className="text-sky-400"/>
              </a>
           </div>
           <div className="p-2 bg-slate-50 rounded-xl flex items-start gap-2">
              <MapPin size={10} className="text-rose-500 mt-0.5 shrink-0"/>
              <p className="text-[10px] font-bold text-slate-800 uppercase leading-tight">{activeJob.visitAddress.fullAddress}, {activeJob.visitAddress.area}, {activeJob.visitAddress.city}</p>
           </div>
        </section>

        <section className={`rounded-[1.5rem] p-4 shadow border-4 text-white space-y-3 animate-in fade-in ${activeJob.status === ComplaintStatus.REMINDER ? 'bg-rose-900 border-rose-800' : 'bg-[#0f172a] border-slate-800'}`}>
           <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <div className="flex items-center gap-2 text-sky-400 font-black text-[8px] uppercase tracking-widest"><MessageSquare size={10}/> PREVIOUS FIELD REMARKS</div>
              <p className="text-[8px] font-black text-white uppercase">{lastRemarkData?.time ? new Date(lastRemarkData.time).toLocaleString([], {day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}) : 'N/A'}</p>
           </div>
           <p className="text-[12px] font-black italic leading-tight uppercase">"{lastRemarkData?.text}"</p>
           <div className="flex justify-end pt-1">
              <span className="bg-white/10 px-3 py-1.5 rounded-lg text-[13px] font-black uppercase tracking-widest text-sky-300 border border-sky-500/20">STATUS: {lastRemarkData?.status}</span>
           </div>
        </section>

        <section className="bg-white rounded-[1.8rem] p-4 shadow border-2 border-slate-100 space-y-4">
           <div className="flex items-center gap-2 text-sky-600 font-black text-[9px] uppercase tracking-widest">PRODUCT INFORMATION</div>
           <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                   <label className="text-[7px] font-black text-slate-400 uppercase ml-1">Category</label>
                   <select className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-[9px] uppercase border-none outline-none" value={unitData.productType} onChange={e => setUnitData({...unitData, productType: e.target.value as ProductType})}>
                      {Object.values(ProductType).map(t => <option key={t} value={t}>{t}</option>)}
                   </select>
                </div>
                <div className="space-y-1">
                   <label className="text-[7px] font-black text-slate-400 uppercase ml-1">Model No.</label>
                   <select className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-[9px] uppercase border-none outline-none" value={unitData.modelNumber} onChange={e => setUnitData({...unitData, modelNumber: e.target.value})}>
                      <option value="">-- SELECT --</option>
                      {availableModels.map(m => <option key={m} value={m}>{m}</option>)}
                   </select>
                </div>
                <div className="space-y-1">
                   <label className="text-[7px] font-black text-slate-400 uppercase ml-1">{unitData.productType === ProductType.AC ? 'IDU S/N' : 'Serial'}</label>
                   <input className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-[9px] uppercase outline-none" value={unitData.productType === ProductType.AC ? unitData.indoorSerial : unitData.serialNumber} onChange={e => setUnitData({...unitData, [unitData.productType === ProductType.AC ? 'indoorSerial' : 'serialNumber']: e.target.value.toUpperCase()})} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                 <div className="space-y-1">
                    <label className="text-[7px] font-black text-slate-400 uppercase ml-1">D.O.P</label>
                    <input type="date" className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-[8.5px] outline-none" value={unitData.purchaseDate} onChange={e => setUnitData({...unitData, purchaseDate: e.target.value})} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[7px] font-black text-slate-400 uppercase ml-1">Unit Type</label>
                    <select className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-[9px] uppercase outline-none" value={unitData.unitType} onChange={e => setUnitData({...unitData, unitType: e.target.value as UnitType})}>
                       <option value={UnitType.CUSTOMER_UNIT}>End User</option>
                       <option value={UnitType.DEALER_UNIT}>Dealer Stock</option>
                    </select>
                 </div>
                 <div className="space-y-1">
                    <label className="text-[7px] font-black text-slate-400 uppercase ml-1">Origin Dealer</label>
                    <select className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-[9px] uppercase outline-none" value={unitData.dealerName} onChange={e => setUnitData({...unitData, dealerName: e.target.value})}>
                       <option value="">-- UNKNOWN --</option>
                       {dealers?.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                 </div>
              </div>
           </div>
        </section>

        <div className="grid grid-cols-2 gap-2.5">
           <section className="bg-white rounded-[1.5rem] p-3 shadow border-2 border-slate-100">
              <label className="text-[8px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1 mb-2"><Hammer size={10}/> TECHNICAL REPAIR</label>
              <MultiSelectBox label="Repair Actions" options={repairOptions} selected={repairedParts} onChange={setRepairedParts} icon={Hammer} colorClass="text-emerald-500" />
           </section>
           <section className="bg-white rounded-[1.5rem] p-3 shadow border-2 border-slate-100">
              <label className="text-[8px] font-black text-sky-600 uppercase tracking-widest flex items-center gap-1 mb-2"><RefreshCw size={10}/> PARTS REPLACEMENT</label>
              <MultiSelectBox label="Replaced Items" options={replacementOptions} selected={replacedParts} onChange={setReplacedParts} icon={RefreshCw} colorClass="text-sky-500" />
           </section>
        </div>

        <section className="bg-white rounded-[1.5rem] p-4 shadow border-2 border-slate-100 space-y-3">
           <div className="flex items-center justify-between">
              <div className="font-black text-[9px] uppercase tracking-widest text-slate-900">Technical Field Remarks</div>
              <button onClick={toggleRecording} className={`p-2.5 rounded-xl shadow active:scale-90 ${isRecording ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-900 text-white'}`}>{isRecording ? <MicOff size={16}/> : <Mic size={16}/>}</button>
           </div>
           <div className="relative">{aiProcessing && <div className="absolute top-3 right-3"><Loader2 className="animate-spin text-sky-600" size={14}/></div>}<textarea className="w-full bg-slate-50 p-3.5 rounded-2xl font-black text-[11px] uppercase outline-none shadow-inner border-2 border-slate-50" rows={3} placeholder="Dictate technical notes here..." value={mainNote} onChange={e => setMainNote(e.target.value)}/></div>
        </section>

        <section className="bg-white rounded-[1.5rem] p-4 shadow border-2 border-slate-100 space-y-3">
           <div className="flex justify-between items-center font-black text-[9px] uppercase text-slate-900">IMAGE UPLOAD EVIDENCE <span>{photos.length}/12</span></div>
           <div className="flex flex-wrap gap-2.5 p-0.5">
              {photos.map((p, i) => (
                <div key={i} className="relative w-20 h-20">
                   <img src={p} className="w-full h-full object-cover rounded-xl shadow-sm border cursor-pointer" onClick={() => setZoomUrl(p)}/>
                   <button onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 bg-rose-600 text-white p-1 rounded-full shadow-lg"><Trash2 size={10}/></button>
                </div>
              ))}
              {photos.length < 12 && (
                <label className="w-20 h-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 cursor-pointer active:scale-95 transition-all">
                   <Camera size={20}/><span className="text-[6px] font-black uppercase mt-1">CAPTURE</span><input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
              )}
           </div>
        </section>

        <section className="bg-white rounded-[1.5rem] p-5 shadow-lg border-4 border-emerald-500/20 space-y-4">
           <div className="flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase tracking-widest border-b border-emerald-50 pb-1.5"><Landmark size={16}/> CASH COLLECTION</div>
           <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                 <div className="space-y-1">
                    <label className="text-[7px] font-black text-slate-400 uppercase ml-1">Visiting</label>
                    <input type="number" className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-center" value={unitData.visitCharges} onChange={e => setUnitData({...unitData, visitCharges: Number(e.target.value)})} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[7px] font-black text-slate-400 uppercase ml-1">Parts Cost</label>
                    <input type="number" className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-center" value={unitData.bodyPartsCharges} onChange={e => setUnitData({...unitData, bodyPartsCharges: Number(e.target.value)})} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[7px] font-black text-slate-400 uppercase ml-1">Logistics</label>
                    <input type="number" className="w-full bg-slate-50 p-2.5 rounded-xl font-black text-center" value={unitData.logisticsCharges} onChange={e => setUnitData({...unitData, logisticsCharges: Number(e.target.value)})} />
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-3 items-center">
                 <div className="space-y-1">
                    <label className="text-[7px] font-black text-slate-400 uppercase ml-1">Service Labour</label>
                    <input type="number" className="w-full bg-slate-50 p-3.5 rounded-2xl font-black text-lg text-emerald-600 border-2 border-emerald-100" value={unitData.serviceCharges} onChange={e => setUnitData({...unitData, serviceCharges: Number(e.target.value)})} />
                 </div>
                 <div className="bg-emerald-600 p-4 rounded-2xl text-white shadow h-full flex flex-col justify-center">
                    <p className="text-[7px] font-black opacity-60 uppercase">GRAND TOTAL</p>
                    <p className="text-xl font-black tracking-tighter">Rs.{(Number(unitData.visitCharges) + Number(unitData.serviceCharges) + Number(unitData.bodyPartsCharges) + Number(unitData.logisticsCharges))}</p>
                 </div>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl">
                 <label className="text-[8px] font-black text-slate-500 uppercase tracking-widest ml-1">RECEIPT #</label>
                 <input type="text" className="flex-1 bg-white border-none p-2 rounded-lg font-black uppercase text-[11px] text-center shadow-sm" value={unitData.slipNo} onChange={e => setUnitData({...unitData, slipNo: e.target.value.toUpperCase()})} />
              </div>
           </div>
        </section>

        <section className="bg-slate-900 rounded-[2.5rem] p-6 space-y-6 shadow-2xl relative overflow-hidden">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
              <div className="flex flex-col gap-1.5 flex-1">
                 <label className="text-[9px] font-black text-sky-400 uppercase tracking-widest ml-4">UPDATE SERVICE STATUS</label>
                 <select className="w-full bg-slate-800 p-4 rounded-2xl font-black text-xs uppercase text-white outline-none border-2 border-slate-700" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value as ComplaintStatus)}>
                    {[ComplaintStatus.NOT_RESPONDING, ComplaintStatus.HOUSE_CLOSED, ComplaintStatus.PFA_CUSTOMER, ComplaintStatus.ON_ROOT, ComplaintStatus.PART_TO_ATTEND, ComplaintStatus.WORK_DONE, ComplaintStatus.NOT_AGREE_FOR_PAYMENT, ComplaintStatus.PART_REQUIRED, ComplaintStatus.IN_PROCESS].map(s => <option key={s} value={s}>{s}</option>)}
                 </select>
              </div>
              <button onClick={handleMasterSubmit} disabled={isSubmitting} className="flex-1 bg-sky-500 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg self-end h-[56px]">
                 {isSubmitting ? <Loader2 className="animate-spin" size={20}/> : <ShieldCheck size={20}/>} SUBMIT SERVICE REPORT
              </button>
           </div>
           
           <div className="bg-white rounded-[2rem] p-4 space-y-3 relative z-10 shadow-inner">
              <div className="flex justify-between items-center px-1">
                 <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><PenTool size={12}/> CUSTOMER SIGNATURE ACKNOWLEDGEMENT</label>
                 <button onClick={clearSignature} className="text-rose-500 font-black text-[8px] uppercase flex items-center gap-1 hover:underline"><Eraser size={10}/> Clear Pad</button>
              </div>
              <div className="bg-slate-50 border-2 border-slate-100 rounded-xl overflow-hidden h-32 relative touch-none">
                 <canvas 
                   ref={sigCanvasRef} 
                   className="w-full h-full cursor-crosshair"
                   onMouseDown={startDrawing}
                   onMouseMove={draw}
                   onMouseUp={stopDrawing}
                   onMouseLeave={stopDrawing}
                   onTouchStart={startDrawing}
                   onTouchMove={draw}
                   onTouchEnd={stopDrawing}
                 />
              </div>
              <p className="text-[7px] text-center font-bold text-slate-300 uppercase tracking-[0.2em]">Service Verification signature required</p>
           </div>
        </section>
      </div>
    </div>
  );
}
