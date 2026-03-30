import { useState, useEffect } from 'react';
import { Fuel, MapPin, Banknote, Wrench, Settings as SettingsIcon, Save, Info, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/utils';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';

export default function Settings() {
  const location = useLocation();
  const navigate = useNavigate();
  const { 
    generalInfo, fuelMetrics, distanceSettings, serviceRates, maintenanceSettings,
    updateGeneral, updateFuelPrice, updateDistance, updateServiceRates, updateMaintenance 
  } = useSettings();

  const tabFromPath = location.pathname.split('/').pop();
  const validTabs = ['fuel', 'zones', 'rates', 'maintenance'];
  const activeTab = validTabs.includes(tabFromPath) ? tabFromPath : 'general';

  const [localGeneral, setLocalGeneral] = useState(generalInfo);
  const [localFuel, setLocalFuel] = useState(fuelMetrics.dieselPrice);
  const [localDistance, setLocalDistance] = useState(distanceSettings);
  const [localRates, setLocalRates] = useState(serviceRates);
  const [localMaintenance, setLocalMaintenance] = useState(maintenanceSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  useEffect(() => {
    if (saveStatus) {
      const timer = setTimeout(() => setSaveStatus(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  const tabs = [
    { id: 'general', label: 'General Info', icon: SettingsIcon },
    { id: 'fuel', label: 'Fuel Metrics', icon: Fuel },
    { id: 'zones', label: 'Distance Zones', icon: MapPin },
    { id: 'rates', label: 'Service Rates', icon: Banknote },
    { id: 'maintenance', label: 'Maintenance Hub', icon: Wrench },
  ];

  const handleTabChange = (tabId) => {
    navigate(`/admin/settings${tabId === 'general' ? '' : `/${tabId}`}`);
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API delay
    setTimeout(() => {
      if (activeTab === 'general') updateGeneral(localGeneral);
      if (activeTab === 'fuel') updateFuelPrice(localFuel);
      if (activeTab === 'zones') updateDistance(localDistance);
      if (activeTab === 'rates') updateServiceRates(localRates);
      if (activeTab === 'maintenance') updateMaintenance(localMaintenance);
      
      setIsSaving(false);
      setSaveStatus('success');
    }, 800);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 min-h-[calc(100vh-8rem)]">
      
      {/* Settings Navigation */}
      <div className="w-full lg:w-64 shrink-0 space-y-2">
        <div className="px-5 py-2 mb-2">
          <p className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em]">System Configuration</p>
        </div>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={cn(
              "w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all text-left group",
              activeTab === tab.id 
                ? "bg-neutral-800 text-white shadow-xl border border-neutral-700/50 pointer-events-none" 
                : "text-neutral-500 hover:bg-neutral-800/40 hover:text-neutral-300 border border-transparent"
            )}
          >
            <div className={cn("p-2 rounded-xl border shadow-inner transition-all duration-300", activeTab === tab.id ? "bg-accent-500/10 text-accent-400 border-accent-500/30 scale-110" : "bg-neutral-900 border-neutral-800 text-neutral-600 group-hover:border-neutral-700 group-hover:text-neutral-400")}>
               <tab.icon size={16} />
            </div>
            {tab.label}
          </button>
        ))}
        
        <div className="mt-8 p-6 bg-neutral-900/50 border border-dashed border-neutral-800 rounded-3xl">
           <div className="flex items-center gap-3 mb-3 text-emerald-500/50">
             <ShieldCheck size={20} />
             <span className="text-[10px] font-black uppercase tracking-widest leading-none">Global Sync Active</span>
           </div>
           <p className="text-[9px] text-neutral-600 font-bold uppercase tracking-widest leading-relaxed">All node updates are broadcasted to the farmer network in real-time.</p>
        </div>
      </div>

      {/* Settings Content Area */}
      <div className="flex-1 space-y-6">
        
        <Card className="shadow-2xl border-neutral-700/50 bg-neutral-800 rounded-[2rem] overflow-hidden">
          <CardHeader className="border-b border-neutral-700/50 bg-neutral-900/50 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl md:text-2xl font-black text-white uppercase tracking-tight italic flex items-center gap-3">
                   {tabs.find(t => t.id === activeTab)?.label}
                   <div className="w-2 h-2 rounded-full bg-accent-500 animate-pulse"></div>
                </CardTitle>
                <CardDescription className="text-[10px] md:text-xs uppercase font-bold tracking-widest text-neutral-500 mt-2">
                  {activeTab === 'general' && "Manage base hub identity and administrative touchpoints."}
                  {activeTab === 'fuel' && "Real-time diesel cost injection for logistics overhead mapping."}
                  {activeTab === 'zones' && "Configure distance-based surcharges and operational radii."}
                  {activeTab === 'rates' && "Modify unit economics for standard tractor operations."}
                  {activeTab === 'maintenance' && "Threshold triggers for preventive fleet service protocols."}
                </CardDescription>
              </div>
              <Button 
                onClick={handleSave}
                disabled={isSaving}
                className={cn(
                  "gap-2 font-black uppercase tracking-widest h-12 px-8 rounded-xl border-none transition-all shadow-lg",
                  saveStatus === 'success' 
                    ? "bg-emerald-500 text-neutral-950 scale-105" 
                    : "bg-accent-500 hover:bg-accent-400 text-neutral-950"
                )}
              >
                {isSaving ? "Syncing..." : saveStatus === 'success' ? <><CheckCircle2 size={18} /> Synced</> : <><Save size={18} /> Update Node</>}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-10">
            
            {/* General Settings */}
            {activeTab === 'general' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Hub Name</label>
                    <Input 
                      value={localGeneral.hubName} 
                      onChange={(e) => setLocalGeneral({...localGeneral, hubName: e.target.value})}
                      className="bg-neutral-900 border-neutral-700 font-bold text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Main Location</label>
                    <Input 
                      value={localGeneral.hubLocation} 
                      onChange={(e) => setLocalGeneral({...localGeneral, hubLocation: e.target.value})}
                      className="bg-neutral-900 border-neutral-700 font-bold text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                    />
                  </div>
                </div>
                <div className="space-y-6">
                   <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Support Email</label>
                    <Input 
                      type="email"
                      value={localGeneral.supportEmail} 
                      onChange={(e) => setLocalGeneral({...localGeneral, supportEmail: e.target.value})}
                      className="bg-neutral-900 border-neutral-700 font-bold text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Ops Email Address</label>
                    <Input 
                      type="email"
                      value={localGeneral.contactEmail} 
                      onChange={(e) => setLocalGeneral({...localGeneral, contactEmail: e.target.value})}
                      className="bg-neutral-900 border-neutral-700 font-bold text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Fuel Settings */}
            {activeTab === 'fuel' && (
              <div className="max-w-md space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Current Diesel Price (₦/L)</label>
                  <div className="relative">
                     <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-accent-500 font-black">₦</div>
                     <Input 
                      type="number" 
                      value={localFuel} 
                      onChange={(e) => setLocalFuel(e.target.value)}
                      className="pl-10 bg-neutral-900 border-neutral-700 font-black text-2xl text-white h-16 rounded-2xl focus:border-accent-500 shadow-inner" 
                    />
                  </div>
                </div>
                <div className="p-5 bg-neutral-900/50 border border-neutral-700/50 rounded-2xl flex items-start gap-4">
                   <Info size={20} className="text-blue-400 mt-1 shrink-0" />
                   <div>
                     <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest mb-1">Impact Analysis</p>
                     <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider leading-relaxed">Auto-adjusts recommended margins for all active jobs based on fuel consumption telemetry.</p>
                   </div>
                </div>
              </div>
            )}

            {/* Distance Zones Settings */}
            {activeTab === 'zones' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Included Base Distance (KM)</label>
                    <div className="relative">
                      <Input 
                        type="number" 
                        value={localDistance.baseDistance} 
                        onChange={(e) => setLocalDistance({...localDistance, baseDistance: parseInt(e.target.value)})}
                        className="bg-neutral-900 border-neutral-700 font-black text-xl text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-neutral-600 uppercase">km</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Surcharge Rate (₦/KM)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-accent-500 font-black">₦</div>
                      <Input 
                        type="number" 
                        value={localDistance.perKmRate} 
                        onChange={(e) => setLocalDistance({...localDistance, perKmRate: parseInt(e.target.value)})}
                        className="pl-10 bg-neutral-900 border-neutral-700 font-black text-xl text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Minimum Dispatch Charge (₦)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-accent-500 font-black">₦</div>
                      <Input 
                        type="number" 
                        value={localDistance.minCharge} 
                        onChange={(e) => setLocalDistance({...localDistance, minCharge: parseInt(e.target.value)})}
                        className="pl-10 bg-neutral-900 border-neutral-700 font-black text-xl text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                      />
                    </div>
                  </div>
                  <div className="p-6 bg-accent-500/5 rounded-3xl border border-accent-500/10 flex items-start gap-4">
                     <MapPin size={24} className="text-accent-500 mt-1" />
                     <div className="space-y-1">
                        <p className="text-xs font-black text-white uppercase italic tracking-tight">Zone Preview</p>
                        <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-[0.15em] leading-relaxed">
                          A booking at 15km will incur a surcharge of ₦{(15 - localDistance.baseDistance) * localDistance.perKmRate} (Excluding base labor).
                        </p>
                     </div>
                  </div>
                </div>
              </div>
            )}

            {/* Service Rates Settings */}
            {activeTab === 'rates' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries(localRates).map(([service, price]) => (
                    <div key={service} className="p-5 bg-neutral-900 rounded-3xl border border-neutral-800 space-y-3 group hover:border-accent-500/30 transition-all">
                      <label className="text-[9px] uppercase font-black tracking-[0.2em] text-neutral-500 pl-1 group-hover:text-accent-400">{service} Rate (₦/ha)</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-600 font-bold">₦</div>
                        <Input 
                          type="number" 
                          value={price} 
                          onChange={(e) => setLocalRates({...localRates, [service]: parseInt(e.target.value)})}
                          className="pl-8 bg-neutral-950 border-neutral-800 font-black text-lg text-white h-12 rounded-xl focus:border-accent-500 shadow-inner" 
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-2xl flex gap-3">
                   <AlertTriangle size={18} className="text-yellow-500 mt-0.5" />
                   <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest leading-relaxed">Warning: Adjusting base rates will affect all future quotes instantly. Existing bookings will retain their original lock price.</p>
                </div>
              </div>
            )}

            {/* Maintenance Settings */}
            {activeTab === 'maintenance' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Standard Service Interval</label>
                    <div className="relative">
                      <Input 
                        type="number" 
                        value={localMaintenance.serviceIntervalHours} 
                        onChange={(e) => setLocalMaintenance({...localMaintenance, serviceIntervalHours: parseInt(e.target.value)})}
                        className="bg-neutral-900 border-neutral-700 font-black text-xl text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-neutral-600 uppercase">hours</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-neutral-400 pl-1">Pre-Alert Threshold</label>
                    <div className="relative">
                      <Input 
                        type="number" 
                        value={localMaintenance.urgentAlertThreshold} 
                        onChange={(e) => setLocalMaintenance({...localMaintenance, urgentAlertThreshold: parseInt(e.target.value)})}
                        className="bg-neutral-900 border-neutral-700 font-black text-xl text-white h-14 rounded-2xl focus:border-accent-500 shadow-inner" 
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-neutral-600 uppercase">hours</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="p-6 bg-red-500/5 rounded-3xl border border-red-500/10 h-full flex flex-col justify-center gap-4">
                     <AlertTriangle size={32} className="text-red-500" />
                     <div className="space-y-1">
                        <p className="text-xs font-black text-white uppercase italic tracking-tight">Critical Monitoring</p>
                        <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest leading-relaxed">
                          The system will flag units for mandatory withdrawal from dispatch logic when the pre-alert threshold is reached.
                        </p>
                     </div>
                  </div>
                </div>
              </div>
            )}

          </CardContent>
        </Card>

      </div>
    </div>
  );
}
