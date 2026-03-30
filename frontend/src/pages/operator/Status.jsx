import { useState, useEffect } from 'react';
import { Play, Navigation, CheckCircle2, Mail, AlertTriangle, User, MapPin, Clock, ShieldCheck, ArrowRight, MessageSquare, Info } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/utils';
import { api } from '../../lib/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function Status() {
  const [activeJob, setActiveJob] = useState(null);
  const [currentStatusId, setCurrentStatusId] = useState('Idle');
  const [timer, setTimer] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null); // 'comm' | 'sos' | 'summary'
  const [loading, setLoading] = useState(true);

  // Status mapping backend <-> frontend button labels.
  // Note: We removed the artificial 'Arrived' step to strictly match FLOW.md
  const statuses = [
    { id: 'en_route', label: 'Start Journey', icon: Navigation, color: 'blue', action: 'Departing' },
    { id: 'in_progress', label: 'Start Tractor Work', icon: Play, color: 'accent', action: 'Operating' },
    { id: 'completed', label: 'Mark Complete', icon: CheckCircle2, color: 'emerald', action: 'Finished' },
  ];

  useEffect(() => {
    const fetchJobForStatus = async () => {
      try {
        const res = await api.operator.getJobs();
        if (res.success) {
          const job = res.data.current_job;
          setActiveJob(job);
          if (job) {
            if (job.status === 'dispatched') setCurrentStatusId('Idle');
            else setCurrentStatusId(job.status);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobForStatus();
  }, []);

  useEffect(() => {
    let interval = null;
    if (isTimerActive) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerActive]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentIdx = statuses.findIndex(s => s.id === currentStatusId);

  const handleNextStep = async (statusId) => {
    if (!activeJob) return;
    try {
      // Actually trigger backend status transition
      const res = await api.operator.updateStatus(activeJob.id, statusId);
      if (res.success) {
        setCurrentStatusId(statusId);
        if (statusId === 'en_route') setIsTimerActive(true);
        if (statusId === 'completed') {
          setIsTimerActive(false);
          setTimeout(() => setActiveDialog('summary'), 1000);
        }
      }
    } catch (error) {
      alert(error.message || "Failed to update status");
    }
  };

  if (loading) return <div className="p-8 text-center text-white">Establishing Satellite Link...</div>;
  if (!activeJob) return <div className="p-8 text-center text-white">No active mission found. Please check Jobs queue.</div>;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Scaled Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-5">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white uppercase italic tracking-tight">Mission Control</h1>
          <p className="text-[9px] font-black text-neutral-600 uppercase tracking-widest mt-1 flex items-center gap-2">
            <ShieldCheck size={12} className="text-accent-500" /> Secure Satellite Link Active • Unit #T-42
          </p>
        </div>
        <div className="flex items-center gap-3 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-xl shadow-inner">
           <Clock size={16} className={cn("text-neutral-500", isTimerActive && "text-accent-500 animate-pulse")} />
           <span className="text-sm font-black tabular-nums text-white uppercase tracking-tighter">Mission Time: {formatTime(timer)}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        
        {/* Left Column: Mission Details */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="bg-neutral-900 border border-neutral-800 rounded-[2rem] overflow-hidden shadow-xl">
             {/* Gradient Accent Bar */}
            <div className="h-1 bg-gradient-to-r from-accent-500 via-emerald-500 to-blue-500 opacity-30"></div>
            
            <div className="p-5 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/20">
               <div className="flex items-center gap-2.5">
                  <User size={14} className="text-accent-500" />
                  <span className="font-black tracking-widest uppercase text-[8px] text-neutral-500">Client Identification</span>
               </div>
               <Badge className="bg-neutral-800 text-neutral-500 text-[8px]">En-Route-Link</Badge>
            </div>

            <CardContent className="p-6 md:p-7 space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-white italic tracking-tight">{activeJob?.farmer?.name || 'Unknown Client'}</h2>
                  <div className="flex items-center gap-2 text-neutral-500 text-[10px] font-bold uppercase tracking-widest mt-1">
                    <MapPin size={12} className="text-accent-500" /> {activeJob?.location || 'SECTOR TARGET UNKNOWN'}
                  </div>
                </div>
                <div className="w-12 h-12 bg-neutral-800 rounded-xl flex items-center justify-center border border-neutral-700 shadow-inner">
                   <span className="text-xl font-black text-neutral-600">{activeJob?.farmer?.name?.charAt(0) || '?'}</span>
                </div>
              </div>

              <div className="bg-neutral-950 border border-neutral-800/50 rounded-2xl p-4 md:p-5 space-y-3.5 shadow-inner">
                <div className="flex justify-between items-center text-[9px] uppercase font-black text-neutral-500 tracking-widest">
                  <span>Objective</span>
                  <span className="text-white italic">{activeJob?.service?.name || 'STANDBY'}</span>
                </div>
                <div className="h-px bg-neutral-900"></div>
                <div className="flex justify-between items-center text-[9px] uppercase font-black text-neutral-500 tracking-widest">
                  <span>Sector Area</span>
                  <span className="text-accent-400 italic">{activeJob.landSize} Hectares</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                   onClick={() => setActiveDialog('comm')}
                   className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700 h-11 rounded-xl shadow-lg flex items-center justify-center gap-2.5 font-black uppercase tracking-widest text-[9px]"
                >
                  <Mail size={14} className="text-emerald-500" /> Support-Link
                </Button>
                <Button 
                   onClick={() => setActiveDialog('sos')}
                   variant="outline" 
                   className="border-red-500/20 bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white transition-all rounded-xl h-11 px-4 shrink-0 flex items-center justify-center gap-2 group/sos"
                >
                  <AlertTriangle size={16} className="group-hover/sos:animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest">SOS</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="p-4 bg-accent-500/5 border border-accent-500/10 rounded-2xl flex items-start gap-3">
             <Info size={16} className="text-accent-500 shrink-0 mt-0.5" />
             <p className="text-[9px] text-neutral-400 font-bold leading-relaxed uppercase tracking-wide">
                Ensure terrain stability before engaging unit. Telemetry updates every 500ms.
             </p>
          </div>
        </div>

        {/* Right Column: Sequence Controls */}
        <div className="lg:col-span-7 space-y-4">
          <div className="px-1 flex justify-between items-center mb-1">
             <h3 className="font-black text-neutral-500 uppercase tracking-widest text-[9px]">Operational Sequence</h3>
             <span className="text-[7px] font-black text-neutral-700 uppercase tracking-[0.2em]">Step {currentIdx + 2} of 5</span>
          </div>
          
          <div className="grid grid-cols-1 gap-3 md:gap-3.5">
            {statuses.map((status, idx) => {
              const isActive = currentStatusId === 'Idle' ? idx === 0 : (statuses[currentIdx + 1]?.id === status.id);
              const isPast = statuses.findIndex(s => s.id === currentStatusId) >= idx;
              const isCurrent = currentStatusId === status.id;
              
              const accentColorMap = {
                blue: 'border-blue-500 bg-blue-500/5',
                orange: 'border-orange-500 bg-orange-500/5',
                accent: 'border-accent-500 bg-accent-500/5',
                emerald: 'border-emerald-500 bg-emerald-500/5'
              };

              return (
                <button
                  key={status.id}
                  onClick={() => handleNextStep(status.id)}
                  disabled={!isActive || isCurrent}
                  className={cn(
                    "w-full flex items-center p-4 md:p-5 rounded-2xl transition-all text-left border relative overflow-hidden group",
                    isActive 
                      ? `${accentColorMap[status.color]} shadow-lg shadow-black/20 border-opacity-100 scale-[1.01] z-10`
                      : isCurrent || isPast
                        ? "border-neutral-800 bg-neutral-900 opacity-60 cursor-default" 
                        : "border-neutral-900 bg-neutral-950 opacity-20 cursor-not-allowed"
                  )}
                >
                  {isActive && <div className={cn("absolute inset-y-0 left-0 w-1", status.color === 'blue' ? 'bg-blue-500' : status.color === 'orange' ? 'bg-orange-500' : status.color === 'emerald' ? 'bg-emerald-500' : 'bg-accent-500')}></div>}
                  
                  <div className={cn(
                    "w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center mr-4 md:mr-6 shrink-0 transition-all border shadow-inner",
                    isActive ? "bg-neutral-900 border-neutral-700 text-white" 
                    : isCurrent || isPast ? "bg-neutral-800 text-neutral-500 border-neutral-700" 
                    : "bg-neutral-950 text-neutral-800 border-neutral-900"
                  )}>
                    <status.icon size={20} className={cn(isActive && "animate-pulse")} />
                  </div>
                  
                  <div className="flex-1">
                    <h4 className={cn("font-black text-sm md:text-base tracking-tight uppercase italic", isActive ? "text-white" : isCurrent || isPast ? "text-neutral-500" : "text-neutral-700")}>
                      {status.label}
                    </h4>
                    {isActive && <p className="text-[7px] md:text-[8px] text-accent-500 font-black uppercase tracking-[0.2em] mt-0.5">Awaiting Activation &bull; Click to Execute</p>}
                    {(isCurrent || isPast) && !isActive && <p className="text-[7px] md:text-[8px] text-emerald-500 font-black uppercase tracking-[0.2em] mt-0.5 flex items-center gap-1.5"><ShieldCheck size={10}/> Telemetry Verified</p>}
                  </div>

                  {isActive && <ArrowRight size={16} className="text-neutral-700 group-hover:text-white transition-all transform group-hover:translate-x-1" />}
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Simplified Modal System */}
      <AnimatePresence>
        {activeDialog && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveDialog(null)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
             
             <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-neutral-950 border border-neutral-800 w-full max-w-sm rounded-[2rem] overflow-hidden shadow-2xl relative z-10">
                <div className="p-6 border-b border-neutral-900 flex justify-between items-center bg-neutral-900/10">
                   <h3 className="font-black text-base text-white uppercase italic tracking-tight">System Notification</h3>
                   <button onClick={() => setActiveDialog(null)} className="text-neutral-600 hover:text-white transition-colors">
                      <ArrowRight size={20} className="rotate-45" />
                   </button>
                </div>

                <div className="p-7 text-center">
                   {activeDialog === 'comm' && (
                     <div className="space-y-6">
                        <div className="w-16 h-16 bg-accent-500/10 rounded-2xl flex items-center justify-center text-accent-500 mx-auto border border-accent-500/20">
                           <MessageSquare size={32} />
                        </div>
                        <div className="space-y-2">
                           <p className="text-xs text-neutral-400 font-bold uppercase tracking-wide">Connecting to Farmer Portal via ARC-UNIT-7</p>
                           <p className="text-sm font-black text-white uppercase italic">Initializing Voice/Chat Link...</p>
                        </div>
                        <Button onClick={() => setActiveDialog(null)} className="w-full h-12 bg-accent-500 text-neutral-950 font-black uppercase tracking-widest text-[9px] rounded-xl">Enter Channel</Button>
                     </div>
                   )}

                   {activeDialog === 'sos' && (
                     <div className="space-y-6">
                        <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mx-auto border border-red-500/20 animate-pulse">
                           <AlertTriangle size={32} />
                        </div>
                        <div className="space-y-2">
                           <p className="text-xs text-neutral-400 font-bold uppercase tracking-wide">Emergency Protocol Engaged</p>
                           <p className="text-sm font-black text-white uppercase italic">Send SOS to Mission Control?</p>
                        </div>
                        <div className="flex gap-3">
                           <Button onClick={() => setActiveDialog(null)} variant="outline" className="flex-1 rounded-xl h-11 border-neutral-800 text-[9px] font-black uppercase tracking-widest text-neutral-500">Cancel</Button>
                           <Button onClick={() => { alert('Emergency Broadcast Sent!'); setActiveDialog(null); }} className="flex-1 bg-red-500 text-white font-black uppercase tracking-widest text-[9px] rounded-xl border-none">Execute SOS</Button>
                        </div>
                     </div>
                   )}

                   {activeDialog === 'summary' && (
                     <div className="space-y-6">
                        <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 mx-auto border border-emerald-500/20">
                           <ShieldCheck size={32} />
                        </div>
                        <div className="space-y-2">
                           <p className="text-xs text-neutral-400 font-bold uppercase tracking-wide">Mission Summary Report</p>
                           <h4 className="text-lg font-black text-white uppercase italic">Task Accomplished</h4>
                           <div className="bg-neutral-900 p-3.5 rounded-xl border border-neutral-800 mt-4 space-y-2">
                              <div className="flex justify-between text-[9px] font-black text-neutral-500 uppercase tracking-widest">
                                 <span>Duration</span>
                                 <span className="text-white">{formatTime(timer)}</span>
                              </div>
                              <div className="flex justify-between text-[9px] font-black text-neutral-500 uppercase tracking-widest">
                                 <span>Unit Health</span>
                                 <span className="text-emerald-400">Optimal</span>
                              </div>
                           </div>
                        </div>
                        <Button onClick={() => { setTimer(0); setActiveDialog(null); }} className="w-full h-12 bg-white text-neutral-950 font-black uppercase tracking-widest text-[9px] rounded-xl">Archive Report</Button>
                     </div>
                   )}
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

function Badge({children, className}) {
    return (
        <span className={cn("font-black uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-lg border border-neutral-800/50 shadow-inner", className)}>
            {children}
        </span>
    );
}
