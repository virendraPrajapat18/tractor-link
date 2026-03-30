import { useState, useRef, useEffect } from 'react';
import { Fuel as FuelIcon, PlusCircle, Calendar, ArrowRight, Zap, Upload, FileText, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { api } from '../../lib/api';

export default function Fuel() {
  const [fuelLogs, setFuelLogs] = useState([]);
  const [summary, setSummary] = useState({ total_cost: 0, total_liters: 0 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    amount: '',
    cost: '',
    station: '',
  });
  const [receipt, setReceipt] = useState(null);
  const fileInputRef = useRef(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [historyRes, summaryRes] = await Promise.all([
        api.operator.getFuelHistory(),
        api.operator.getFuelSummary()
      ]);
      if (historyRes.success) setFuelLogs(historyRes.data);
      if (summaryRes.success) setSummary(summaryRes.data);
    } catch (err) {
      console.error("Failed to fetch fuel data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReceipt(file);
    }
  };

  const handleCommit = async () => {
    if (!formData.amount || !formData.cost || !formData.station) {
      alert('Please fill all fields');
      return;
    }

    try {
      setSubmitting(true);
      // In a real app with file upload, we would use FormData here.
      // For now, we follow the API spec which takes a JSON body.
      const fuelData = {
        liters: parseFloat(formData.amount),
        cost: parseFloat(formData.cost),
        station: formData.station,
        receiptUrl: receipt ? "pending_upload" : null // Receipt handling placeholder
      };

      const res = await api.operator.addFuelLog(fuelData);
      if (res.success) {
        setFormData({ amount: '', cost: '', station: '' });
        setReceipt(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        await fetchData();
      }
    } catch (err) {
      console.error("Failed to add fuel log:", err);
      alert(err.message || "Failed to commit entry");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <header className="py-2 md:border-b border-neutral-800 md:pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">Fuel Telemetry & Logistics</h1>
          <p className="text-[10px] uppercase font-bold text-neutral-500 mt-0.5 tracking-widest font-mono">Consumables management for assigned unit fleet.</p>
        </div>
        <div className="text-right bg-neutral-900/50 border border-neutral-800/50 px-5 py-2.5 rounded-xl shadow-inner group transition-colors hover:border-accent-500/30">
           <p className="text-[9px] text-neutral-500 font-black uppercase tracking-widest mb-1 leading-none">Total Resource Cost</p>
           <p className="text-xl font-black text-accent-500 tracking-tighter">₦{summary.total_cost.toLocaleString()}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        
        {/* Left Column: Add Entry */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-black text-neutral-500 uppercase tracking-widest text-[9px] ml-2 mb-2">Manual Input Sequence</h3>
          
          <Card className="bg-neutral-800/40 border-neutral-700/30 shadow-xl relative overflow-hidden rounded-[1.5rem] group hover:border-accent-500/30 transition-all">
            <div className="absolute top-0 right-0 p-6 opacity-[0.02] pointer-events-none transform translate-x-1/4 -translate-y-1/4 group-hover:scale-110 group-hover:opacity-10 transition-all duration-700">
              <FuelIcon size={200} />
            </div>
            <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-accent-500 to-transparent opacity-30"></div>
            
            <CardContent className="p-6 md:p-8 space-y-6 relative z-10">
              <div className="flex items-center justify-between">
                <h3 className="text-lg md:text-xl font-black text-white flex items-center gap-3">
                  <div className="w-8 h-8 bg-neutral-900 border border-neutral-700/50 rounded-lg flex items-center justify-center text-accent-500 shadow-inner">
                    <Zap size={16} />
                  </div> 
                  Update Reserve
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-black tracking-widest text-neutral-500 pl-1">Volume Liters</label>
                  <Input 
                    type="number" 
                    name="amount"
                    value={formData.amount}
                    onChange={handleInputChange}
                    placeholder="00.00" 
                    className="bg-neutral-900/80 border-neutral-800 text-white font-black h-12 rounded-xl focus:border-accent-500 px-5 text-base" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-black tracking-widest text-neutral-500 pl-1">Cost (NGN)</label>
                  <Input 
                    type="number" 
                    name="cost"
                    value={formData.cost}
                    onChange={handleInputChange}
                    placeholder="000.00" 
                    className="bg-neutral-900/80 border-neutral-800 text-white font-black h-12 rounded-xl focus:border-accent-500 px-5 text-base" 
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[9px] uppercase font-black tracking-widest text-neutral-500 pl-1">Station / Location</label>
                  <Input 
                    name="station"
                    value={formData.station}
                    onChange={handleInputChange}
                    placeholder="Enter station name..." 
                    className="bg-neutral-900/80 border-neutral-800 text-white font-black h-12 rounded-xl focus:border-accent-500 px-5 text-base" 
                  />
                </div>
              </div>

              {/* Receipt Upload Section */}
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-black tracking-widest text-neutral-500 pl-1">Fuel Receipt (Optional)</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`cursor-pointer border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${
                    receipt 
                    ? 'border-emerald-500/50 bg-emerald-500/5' 
                    : 'border-neutral-700/50 bg-neutral-900/50 hover:border-accent-500/30'
                  }`}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileChange}
                    accept="image/*,.pdf"
                  />
                  {receipt ? (
                    <>
                      <CheckCircle2 size={24} className="text-emerald-500" />
                      <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{receipt.name}</p>
                    </>
                  ) : (
                    <>
                      <Upload size={24} className="text-neutral-600 group-hover:text-accent-500" />
                      <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Upload Receipt Image</p>
                    </>
                  )}
                </div>
              </div>
              
              <Button 
                onClick={handleCommit}
                disabled={submitting}
                className="w-full bg-emerald-500 text-neutral-950 hover:bg-emerald-400 font-black px-6 py-4 rounded-xl shadow-lg transition-all hover:-translate-y-0.5 active:scale-95 text-sm uppercase tracking-widest border-none mt-2 disabled:opacity-50"
              >
                {submitting ? "Committing..." : "Commit Entry"} <ArrowRight size={18} className="ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: History */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-black text-neutral-500 uppercase tracking-widest text-[9px] ml-2">Historical Telemetry</h3>
            <button className="text-[9px] font-black uppercase tracking-widest text-accent-500 hover:text-white transition-colors">Audit Full Log</button>
          </div>
          
          <div className="grid grid-cols-1 gap-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {loading ? (
              <div className="p-8 text-center text-neutral-500 uppercase font-black text-[10px] tracking-widest italic animate-pulse">Synchronizing Logs...</div>
            ) : fuelLogs.length > 0 ? fuelLogs.map((log) => (
              <div key={log.id} className="bg-neutral-800/40 border border-neutral-700/20 rounded-xl p-4 flex justify-between items-center hover:border-accent-500/30 hover:bg-neutral-800/60 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-lg bg-neutral-900 border border-neutral-700/30 flex items-center justify-center text-neutral-500 group-hover:text-accent-400 group-hover:bg-neutral-800 transition-all duration-300 shadow-inner">
                    <FuelIcon size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-white text-base tracking-tight leading-none mb-1.5">{log.liters} <span className="text-[10px] text-neutral-500 uppercase tracking-widest ml-0.5">Liters</span></h4>
                    <div className="flex items-center gap-3">
                      <p className="text-[9px] uppercase font-black text-neutral-500 flex items-center gap-1.5">
                        <Calendar size={10} className="text-accent-500/50" /> {new Date(log.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
                      </p>
                      {log.receiptUrl && (
                        <span className="flex items-center gap-1 text-emerald-500 text-[8px] font-black uppercase tracking-widest bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                          <FileText size={8} /> Receipt
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-white text-lg tracking-tighter uppercase">₦{log.cost.toLocaleString()}</p>
                  <p className="text-[8px] uppercase font-black tracking-widest text-neutral-500 mt-1 max-w-[150px] truncate bg-neutral-900/50 px-2 py-0.5 rounded border border-neutral-800/30">{log.station}</p>
                </div>
              </div>
            )) : (
              <div className="p-12 border-2 border-dashed border-neutral-800/50 rounded-2xl text-center">
                <FuelIcon className="mx-auto text-neutral-800 mb-3 opacity-20" size={32} />
                <p className="text-[10px] font-black text-neutral-700 uppercase tracking-widest">No Telemetry Recorded</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
