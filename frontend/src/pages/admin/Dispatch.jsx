import { useState, useEffect } from 'react';
import { MapPin, Navigation, ArrowRight, CheckCircle, ShieldCheck, Zap, X, Loader2, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { api } from '../../lib/api';
import { cn } from '../../lib/utils';

export default function Dispatch() {
  const [pendingJobs, setPendingJobs] = useState([]);
  const [availableOperators, setAvailableOperators] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedOperator, setSelectedOperator] = useState(null);
  const [isDispatching, setIsDispatching] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    fetchActiveData();
  }, []);

  const fetchActiveData = async () => {
    try {
      const jobsRes = await api.admin.getPendingBookings();
      if (jobsRes.success) setPendingJobs(jobsRes.data);
      
      const opsRes = await api.admin.getAvailableOperators();
      if (opsRes.success) setAvailableOperators(opsRes.data);
    } catch (error) {
      console.error("Failed to load dispatch data:", error);
    }
  };

  // URL Auto-selection logic
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    const jobId = params.get('jobId');
    if (jobId) {
      const job = pendingJobs.find(b => b.id === jobId);
      if (job) setSelectedJob(job);
    }
  }, []);

  const handleDispatch = () => {
    if (!selectedJob || !selectedOperator) return;
    
    setIsDispatching(true);
    // Mimic satellite transmission time visually
    setTimeout(async () => {
      try {
        await api.admin.dispatchBooking(selectedJob.id, selectedOperator.id);
        
        // Remove job locally to prevent jumping
        setPendingJobs(prev => prev.filter(j => j.id !== selectedJob.id));
        setAvailableOperators(prev => prev.filter(o => o.id !== selectedOperator.id));
        
        setIsDispatching(false);
        setShowSuccess(true);
        setSelectedJob(null);
        setSelectedOperator(null);
        
        // Auto-hide success
        setTimeout(() => setShowSuccess(false), 4000);
      } catch (error) {
        console.error("Dispatch Failed:", error);
        setIsDispatching(false);
        alert(error.message || "Failed to dispatch operator!");
      }
    }, 1000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full lg:h-[calc(100vh-8rem)] relative">
      
      {/* Pending Jobs */}
      <Card className="flex flex-col h-full bg-neutral-800 border-neutral-700/50 shadow-sm rounded-[1.5rem] overflow-hidden">
        <CardHeader className="bg-neutral-900/50 border-b border-neutral-700/50 pb-4 sm:pb-5 pt-5 sm:pt-6 px-4 sm:px-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-400 border border-blue-500/20">
                <Zap size={16} />
              </div>
              <div>
                <CardTitle className="text-sm sm:text-base text-white font-black tracking-wide uppercase">Job Queue</CardTitle>
                <CardDescription className="text-[10px] sm:text-xs text-neutral-400 font-bold mt-1">Select a task to assign</CardDescription>
              </div>
            </div>
            <Badge className="bg-neutral-950 border border-neutral-800 text-neutral-500 font-black text-[9px] sm:text-[10px] uppercase tracking-widest px-3 py-1.5">{pendingJobs.length} Ready</Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-hide">
          {pendingJobs.map(job => {
            const isSelected = selectedJob?.id === job.id;
            return (
              <Card 
                key={job.id} 
                onClick={() => setSelectedJob(isSelected ? null : job)}
                className={cn(
                  "border p-5 rounded-2xl transition-all cursor-pointer group relative overflow-hidden mb-4",
                  isSelected 
                    ? "border-accent-500 bg-accent-500/[0.03] shadow-[0_0_20px_rgba(234,179,8,0.1)]" 
                    : "border-neutral-700/80 bg-neutral-900/30 hover:border-neutral-600 hover:bg-neutral-800/80"
                )}
              >
                {isSelected && <div className="absolute top-4 right-4 text-accent-500 animate-in zoom-in"><CheckCircle size={20} fill="#eab308" className="text-neutral-950" /></div>}
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className={cn("font-black text-base sm:text-lg transition-colors uppercase tracking-tight", isSelected ? "text-accent-400" : "text-white group-hover:text-accent-400")}>{job.farmer?.name || 'Unknown Farmer'}</h4>
                    <span className="text-[9px] sm:text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em] flex items-center gap-1.5"><Mail size={10} /> Contact: {job.farmer?.phone || 'N/A'}</span>
                  </div>
                  <Badge variant="outline" className={cn("font-black text-[9px] uppercase tracking-widest", isSelected ? "border-accent-500/50 text-accent-400 bg-accent-500/10" : "bg-neutral-900 border-neutral-700 text-neutral-500")}>
                    {job.service?.name?.toUpperCase() || 'SERVICE'}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  <div className="flex items-center gap-2.5 p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                    <MapPin size={14} className="text-accent-500 shrink-0" />
                    <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest truncate">{job.location || 'Unknown'}</span>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 bg-neutral-950 rounded-xl border border-neutral-800">
                    <span className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">{job.landSize} Hectares</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-neutral-800/50 flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-neutral-600 uppercase tracking-widest mb-1">Schedule Time</span>
                    <span className="text-xs font-black text-white">{new Date(job.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                  </div>
                  <Button 
                    size="sm" 
                    variant={isSelected ? "primary" : "outline"}
                    className={cn(
                      "rounded-xl font-black text-[10px] uppercase tracking-widest px-6 h-9 transition-all",
                      isSelected ? "bg-accent-500 text-neutral-950 border-accent-500" : "border-neutral-700 text-neutral-400 group-hover:border-accent-500 group-hover:text-accent-400"
                    )}
                  >
                    {isSelected ? "Selected" : "Select"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </CardContent>
      </Card>

      {/* Available Resources */}
      <Card className="flex flex-col h-full bg-neutral-800 border-neutral-700/50 shadow-sm rounded-[1.5rem] overflow-hidden">
        <CardHeader className="bg-neutral-900/50 border-b border-neutral-700/50 pb-4 sm:pb-5 pt-5 sm:pt-6 px-4 sm:px-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                <Navigation size={16} />
              </div>
              <div>
                <CardTitle className="text-sm sm:text-base text-white font-black tracking-wide uppercase">Active Fleet</CardTitle>
                <CardDescription className="text-[10px] sm:text-xs text-neutral-400 font-bold mt-1">Available for dispatch</CardDescription>
              </div>
            </div>
            <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-black text-[9px] sm:text-[10px] uppercase tracking-widest px-3 py-1.5">{availableOperators.length} Online</Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-hide relative bg-neutral-900/20">
          
          <div className={cn("transition-all duration-300", !selectedJob && "opacity-40 blur-[2px] pointer-events-none")}>
            <div className="mb-6 h-32 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center relative overflow-hidden shadow-inner">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at center, #fbbf24 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
              <div className="bg-neutral-900/80 backdrop-blur-sm border border-neutral-700/50 px-4 py-2 rounded-xl flex items-center gap-2 relative z-10">
                 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                 <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Targetting: {selectedJob?.landSize || '0'}ha Job</span>
              </div>
            </div>

            <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-4 pl-1">Nearest Operators</h4>

            <div className="space-y-3">
              {availableOperators.map(op => {
                const isOperatorSelected = selectedOperator?.id === op.id;
                const activeTractor = op.tractors?.[0] || { modelName: 'No Tractor', plateNumber: 'N/A' };
                
                return (
                  <Card 
                    key={op.id} 
                    onClick={() => setSelectedOperator(isOperatorSelected ? null : op)}
                    className={cn(
                      "flex items-center justify-between border p-4 rounded-xl transition-all cursor-pointer group shadow-sm",
                      isOperatorSelected 
                        ? "border-accent-500 bg-accent-500/[0.05] shadow-[0_0_15px_rgba(234,179,8,0.1)]" 
                        : "border-neutral-700/80 bg-neutral-900/40 hover:border-neutral-600"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shadow-inner transition-all",
                        isOperatorSelected ? "bg-accent-500 text-neutral-950 border-accent-500" : "bg-neutral-900 border-neutral-700 text-accent-400"
                      )}>
                        <Navigation size={18} className={cn("transition-transform", isOperatorSelected && "rotate-45")} />
                      </div>
                      <div>
                        <h4 className="font-black text-white flex items-center gap-2 text-base">
                          {op.name}
                          <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", isOperatorSelected ? "bg-white" : "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]")}></div>
                        </h4>
                        <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mt-0.5">{activeTractor.modelName} <span className="mx-1">•</span> <span className="text-accent-400">{activeTractor.plateNumber.toUpperCase()}</span></p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={(e) => { e.stopPropagation(); setSelectedOperator(op); handleDispatch(); }}
                      className={cn(
                        "gap-2 px-5 font-black uppercase tracking-wide transition-all h-9 rounded-lg",
                        isOperatorSelected 
                          ? "bg-accent-500 text-neutral-950" 
                          : "bg-neutral-700 hover:bg-neutral-600 text-white"
                      )}
                    >
                      {isOperatorSelected ? "Confirm" : "Assign"} <ArrowRight size={14} />
                    </Button>
                  </Card>
                );
              })}
            </div>
          </div>

          {!selectedJob && (
            <div className="absolute inset-0 flex items-center justify-center p-8 bg-neutral-900/10 backdrop-blur-[1px] z-20 text-center">
               <div className="bg-neutral-950/80 border border-neutral-800 p-6 rounded-3xl shadow-2xl max-w-[280px]">
                  <div className="w-12 h-12 bg-neutral-900 rounded-full flex items-center justify-center mx-auto mb-4 border border-neutral-800">
                     <Zap size={20} className="text-neutral-600" />
                  </div>
                  <h5 className="text-xs font-black text-white uppercase tracking-widest mb-2">Fleet Locked</h5>
                  <p className="text-[10px] font-bold text-neutral-500 leading-relaxed uppercase">Select a pending job from the left queue to unlock the fleet for dispatching.</p>
               </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dispatching Overlay */}
      {isDispatching && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center">
           <div className="bg-neutral-900 border border-neutral-700 p-10 rounded-[3rem] shadow-2xl flex flex-col items-center gap-6 animate-in zoom-in duration-300">
              <div className="relative">
                <Loader2 size={60} className="text-accent-500 animate-spin" />
                <Zap size={24} className="text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-lg font-black text-white uppercase tracking-widest">Transmitting Dispatch</p>
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-[0.3em]">Encrypted Satellite Link...</p>
              </div>
           </div>
        </div>
      )}

      {/* Success Success Overlay */}
      {showSuccess && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-8 py-5 rounded-[2rem] shadow-2xl flex items-center gap-5 animate-in slide-in-from-bottom-10 duration-500 z-[101] border border-emerald-400">
           <div className="bg-emerald-500 p-3 rounded-2xl shadow-inner"><ShieldCheck size={30} /></div>
           <div>
              <p className="text-base font-black uppercase tracking-tight">Mission Dispatched</p>
              <p className="text-xs font-bold opacity-80 uppercase tracking-widest">Operator En Route to Location</p>
           </div>
           <button onClick={() => setShowSuccess(false)} className="ml-4 p-2 hover:bg-white/10 rounded-full"><X size={20} /></button>
        </div>
      )}

    </div>
  );
}
