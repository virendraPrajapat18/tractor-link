import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tractor, MapPin, Navigation, Mail, Info, CheckCircle, Calculator, Map as MapIcon, Loader2, ArrowRight, X } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { cn } from '../../lib/utils';
import { useSettings } from '../../context/SettingsContext';
import { useBookings } from '../../context/BookingContext';
import { api } from '../../lib/api';

export default function BookTractor() {
  const navigate = useNavigate();
  const { serviceRates, calculateBookingPrice, distanceSettings } = useSettings();
  const { addBooking } = useBookings();
  
  const [service, setService] = useState('Plough');
  const [landSize, setLandSize] = useState('');
  const [location, setLocation] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [errors, setErrors] = useState({});
  const [priceDetails, setPriceDetails] = useState({
    basePrice: 0,
    distanceKm: 0,
    distanceCharge: 0,
    fuelSurcharge: 0,
    totalPrice: 0
  });

  // Price Preview logic
  useEffect(() => {
    const getPreview = async () => {
      if (!landSize || parseFloat(landSize) <= 0) return;
      
      setIsPreviewLoading(true);
      try {
        const result = await api.farmer.getPricePreview({
          serviceType: service.toLowerCase(),
          landSize: parseFloat(landSize),
          location: location || 'TBD'
        });
        if (result.success) {
          setPriceDetails(result.data);
        }
      } catch (error) {
        console.error('Preview failed:', error);
      } finally {
        setIsPreviewLoading(false);
      }
    };

    const debounce = setTimeout(getPreview, 500);
    return () => clearTimeout(debounce);
  }, [service, landSize, location]);

  const baseRate = serviceRates[service] || 0;
  const baseTotal = priceDetails.basePrice;
  const distanceSurcharge = priceDetails.distanceCharge;
  const totalCost = priceDetails.totalPrice;

  const validate = () => {
    const newErrors = {};
    if (!landSize || parseFloat(landSize) <= 0) newErrors.landSize = "Size required";
    if (!location || location.trim() === '') newErrors.location = "Location required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBookNow = async () => {
    if (!validate()) return;
    
    setIsBooking(true);
    try {
      const result = await api.farmer.createBooking({
        serviceType: service.toLowerCase(),
        landSize: parseFloat(landSize),
        location
      });
      
      if (result.success) {
        addBooking(result.data);
        setIsConfirmed(true);
        setLandSize('');
        setLocation('');
        setErrors({});
      }
    } catch (error) {
      setErrors({ general: error.message || "Connection failed" });
    } finally {
      setIsBooking(false);
    }
  };

  const services = [
    { id: 'Plough', label: 'Plough', icon: Tractor },
    { id: 'Harrow', label: 'Harrow', icon: Tractor },
    { id: 'Ridge', label: 'Ridge', icon: Tractor },
    { id: 'Full', label: 'Full', icon: Tractor },
  ];

  if (isConfirmed) {
    return (
      <div className="p-4 md:p-6 flex items-center justify-center min-h-[80vh]">
        <Card className="bg-neutral-900 border-neutral-800 w-full max-w-lg p-8 text-center space-y-6 rounded-[2rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-accent-500"></div>
          <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in duration-500">
            <CheckCircle size={48} />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-white tracking-tight uppercase">Booking Confirmed!</h2>
            <p className="text-neutral-500 font-bold text-sm uppercase tracking-widest">Order ID: #B-59203</p>
          </div>
          
          <div className="bg-neutral-850 rounded-2xl p-6 border border-neutral-800 text-left space-y-4">
             <div className="flex justify-between border-b border-neutral-800 pb-3">
               <span className="text-[10px] font-black text-neutral-500 uppercase">Service</span>
               <span className="text-sm font-black text-white uppercase">{service}</span>
             </div>
             <div className="flex justify-between border-b border-neutral-800 pb-3">
               <span className="text-[10px] font-black text-neutral-500 uppercase">Total Amount</span>
               <span className="text-sm font-black text-accent-400">₦{totalCost.toLocaleString()}</span>
             </div>
             <div className="flex justify-between">
               <span className="text-[10px] font-black text-neutral-500 uppercase">Assigned Time</span>
               <span className="text-sm font-black text-emerald-400 uppercase">Today, 3:00 PM</span>
             </div>
          </div>

          <div className="pt-4 space-y-3">
            <Button 
              onClick={() => navigate('/farmer/track')} 
              className="w-full bg-accent-500 hover:bg-accent-400 text-neutral-950 h-14 rounded-2xl font-black uppercase tracking-wide flex items-center justify-center gap-2"
            >
              Track Now <ArrowRight size={20} />
            </Button>
            <button 
              onClick={() => setIsConfirmed(false)}
              className="text-[10px] font-black text-neutral-500 uppercase tracking-widest hover:text-white transition-colors"
            >
              Make another booking
            </button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-6xl mx-auto pb-24 md:pb-6 relative">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-neutral-900/50 p-4 rounded-2xl border border-neutral-800">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent-500 rounded-xl flex items-center justify-center text-neutral-950 shadow-[0_0_15px_rgba(234,179,8,0.3)]">
              <Tractor size={20} />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-black text-white uppercase tracking-tight">Book Tractor</h1>
              <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest">Instant Rental & Quotation</p>
            </div>
          </div>
          {errors.general && (
            <div className="bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-xl text-red-400 text-[10px] font-black uppercase tracking-widest animate-shake">
              {errors.general}
            </div>
          )}
        </div>
        <div className="px-3 py-1.5 bg-neutral-800 border border-neutral-700 rounded-lg flex items-center gap-2 w-fit">
          <Info size={14} className="text-accent-400" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-300">Rates updated 2h ago</span>
        </div>
      </div>

      <div className={cn("grid grid-cols-1 lg:grid-cols-12 gap-5 transition-all duration-300", isBooking && "opacity-50 pointer-events-none scale-[0.99]")}>
        
        {/* Main Booking Form */}
        <div className="lg:col-span-8 space-y-5">
          <Card className="bg-neutral-800 border-neutral-700/50 rounded-2xl overflow-hidden shadow-sm">
            <CardContent className="p-5 space-y-6">
              
              {/* Service Selection */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest ml-1">Select Service</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {services.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setService(s.id)}
                      className={cn(
                        "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all group",
                        service === s.id 
                          ? "border-accent-500 bg-neutral-900" 
                          : "border-neutral-700 hover:border-neutral-600 bg-neutral-900/50"
                      )}
                    >
                      <s.icon size={18} className={cn("mb-2 transition-colors", service === s.id ? "text-accent-400" : "text-neutral-500 group-hover:text-neutral-300")} />
                      <span className={cn("font-black text-xs uppercase tracking-wide", service === s.id ? "text-accent-400" : "text-neutral-300")}>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 text-left">
                  <div className="flex justify-between items-center px-1">
                     <label className={cn("text-[10px] font-black uppercase tracking-widest", errors.landSize ? "text-red-500" : "text-neutral-500")}>Land Size (Hectares)</label>
                     {errors.landSize && <span className="text-[8px] font-black text-red-500 uppercase tracking-widest flex items-center gap-1"><X size={10} /> Required</span>}
                  </div>
                  <div className="relative">
                    <Input 
                      type="number" 
                      placeholder="e.g. 5" 
                      value={landSize} 
                      onChange={(e) => {
                        setLandSize(e.target.value);
                        if (errors.landSize) setErrors({...errors, landSize: false});
                      }}
                      className={cn(
                        "h-12 bg-neutral-900 text-white font-bold rounded-xl transition-all",
                        errors.landSize ? "border-red-500 bg-red-500/5" : "border-neutral-700 focus:ring-accent-500"
                      )}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-neutral-600 uppercase">ha</div>
                  </div>
                </div>

                <div className="space-y-2 text-left">
                  <div className="flex justify-between items-center px-1">
                     <label className={cn("text-[10px] font-black uppercase tracking-widest", errors.location ? "text-red-500" : "text-neutral-500")}>Map / Village Location</label>
                     {errors.location && <span className="text-[8px] font-black text-red-500 uppercase tracking-widest flex items-center gap-1"><X size={10} /> Required</span>}
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                      <MapPin size={16} />
                    </div>
                    <Input 
                      placeholder="Village name or area" 
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        if (errors.location) setErrors({...errors, location: false});
                      }}
                      className={cn(
                        "pl-10 h-12 bg-neutral-900 text-white font-bold rounded-xl transition-all",
                        errors.location ? "border-red-500 bg-red-500/5" : "border-neutral-700 focus:ring-accent-500"
                      )} 
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex items-center gap-4">
               <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
                 <MapIcon size={20} />
               </div>
               <div>
                 <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Base Rate</p>
                 <p className="text-sm font-bold text-neutral-200">₦{baseRate} per Hectare</p>
               </div>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex items-center gap-4">
               <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                 <CheckCircle size={20} />
               </div>
               <div>
                 <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Availability</p>
                 <p className="text-sm font-bold text-neutral-200">Instant Dispatch Available</p>
               </div>
            </div>
          </div>
        </div>

        {/* Quote Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <Card className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden sticky top-5 shadow-xl">
            <div className="p-4 bg-neutral-800/50 border-b border-neutral-800 flex items-center gap-2">
              <Calculator size={16} className="text-accent-400" />
              <h3 className="font-black text-[10px] uppercase tracking-widest text-white">Auto Quotation</h3>
            </div>
            <CardContent className="p-5 space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold text-neutral-400">
                  <span>Base Price ({landSize || 0} ha)</span>
                  <span className="text-neutral-200">₦{baseTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-neutral-400">
                  <span>Distance Charge ({priceDetails.distanceKm} km)</span>
                  <span className="text-neutral-200">
                    {priceDetails.distanceKm <= distanceSettings.baseDistance 
                      ? "Included" 
                      : `₦${distanceSurcharge.toLocaleString()}`
                    }
                  </span>
                </div>
                <div className="pt-3 border-t border-neutral-800 flex justify-between items-end">
                  <span className="text-xs font-black text-neutral-300 uppercase underline decoration-accent-500 underline-offset-4 decoration-2">Total Amount</span>
                  <span className="text-2xl font-black text-accent-400 tracking-tighter">₦{totalCost.toLocaleString()}</span>
                </div>
                <p className="text-[9px] text-neutral-500 font-bold uppercase text-right tracking-widest">Quote valid for 48 hours</p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <Button 
                  onClick={handleBookNow}
                  disabled={isBooking}
                  className={cn(
                    "w-full h-12 rounded-xl font-black uppercase tracking-wide shadow-lg flex items-center justify-center gap-2 transition-all",
                    Object.keys(errors).length > 0 ? "bg-red-500/20 text-red-500 border border-red-500/30" : "bg-accent-500 hover:bg-accent-400 text-neutral-950 shadow-accent-500/10"
                  )}
                >
                  {isBooking ? <Loader2 size={20} className="animate-spin" /> : Object.keys(errors).length > 0 ? "Check Fields" : "Book Now"}
                </Button>
                <a 
                  href="mailto:support@dummy.com" 
                  className="w-full border border-neutral-700 hover:bg-neutral-800 text-neutral-300 h-12 rounded-xl font-black uppercase tracking-wide flex items-center justify-center gap-2 transition-colors"
                >
                  <Mail size={16} /> Email Hub
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-neutral-800/30 border border-dashed border-neutral-800 rounded-xl p-4">
             <div className="flex gap-3">
               <div className="bg-blue-500/20 text-blue-400 p-2 rounded-lg h-fit"><Info size={16} /></div>
               <div className="space-y-1">
                 <p className="text-[10px] text-white font-black uppercase tracking-widest leading-none">Auto-Scheduling Active</p>
                 <p className="text-[10px] text-neutral-500 leading-relaxed font-semibold">Tractor will be assigned at the earliest available time. Current wait: ~2 hours.</p>
               </div>
             </div>
          </Card>
        </div>

      </div>

      {/* Loading Overlay */}
      {isBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center">
           <div className="bg-neutral-900 border border-neutral-800 p-8 rounded-3xl flex flex-col items-center gap-4 shadow-2xl animate-in fade-in zoom-in duration-300">
              <Loader2 size={40} className="text-accent-500 animate-spin" />
              <p className="text-xs font-black text-white uppercase tracking-[0.2em]">Processing Booking...</p>
           </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .bg-neutral-850 { background-color: #1a1a1a; }
      `}} />
    </div>
  );
}
