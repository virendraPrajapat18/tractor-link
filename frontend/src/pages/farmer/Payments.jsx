import { useState, useEffect } from 'react';
import { CreditCard, Wallet, Building, ArrowUpRight, Download, X, CheckCircle, Clock, ShieldCheck, ChevronRight, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useBookings } from '../../context/BookingContext';
import { api } from '../../lib/api';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../lib/utils';

export default function Payments() {
  const { fetchBookings } = useBookings();
  const [pendingData, setPendingData] = useState({ bookings: [], totalOutstanding: 0 });
  const [isLoading, setIsLoading] = useState(true);
  
  const [selectedTx, setSelectedTx] = useState(null);
  const [paymentPortal, setPaymentPortal] = useState({ open: false, type: '', amount: 0, targetId: null });
  const [paymentStep, setPaymentStep] = useState('method'); // method | processing | success

  const fetchPending = async () => {
    try {
      setIsLoading(true);
      const result = await api.payments.getPending();
      if (result.success) {
        setPendingData(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch pending bookings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handlePayFull = () => {
    setPaymentPortal({ open: true, type: 'Full Settlement', amount: pendingData.totalOutstanding, targetId: 'ALL' });
    setPaymentStep('method');
  };

  const startPayment = async () => {
    try {
      setPaymentStep('processing');
      
      if (paymentPortal.targetId === 'ALL') {
        await api.payments.settleAll();
      } else {
        await api.payments.payBooking({
          bookingId: paymentPortal.targetId,
          amount: paymentPortal.amount,
          method: 'card' // Default for now
        });
      }
      
      // Refresh both local and global booking state
      await fetchPending();
      await fetchBookings();
      
      setPaymentStep('success');
    } catch (error) {
      alert(error.message || 'Payment failed');
      setPaymentStep('method');
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 md:space-y-7 max-w-6xl mx-auto relative pb-24 md:pb-8">
      {/* Compact Header */}
      <header className="border-b border-neutral-800 pb-5 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tight text-white uppercase italic">Finance & Ledger</h1>
          <p className="text-[9px] text-neutral-600 font-black uppercase tracking-widest mt-1">Real-time payment tracking & settlements</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        
        {/* Left Column: Balance & Methods */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6">
          {/* Balance Card - More Compact */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
            <Card className="bg-gradient-to-br from-neutral-900 to-neutral-850 text-white border-neutral-800 shadow-xl relative overflow-hidden rounded-3xl group border-l-2 border-l-accent-500">
              <div className="absolute top-0 right-0 p-6 opacity-[0.02] transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-700">
                <Wallet size={120} />
              </div>
              <CardContent className="p-6 md:p-8 relative z-10">
                <p className="text-neutral-500 text-[9px] font-black tracking-widest uppercase mb-2">Total Outstanding</p>
                <div className="flex items-baseline gap-1.5 mb-6">
                  <span className="text-xl font-black text-accent-500/50 italic">₦</span>
                  <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-white tabular-nums">{pendingData.totalOutstanding.toLocaleString()}</h2>
                </div>
                <Button 
                  onClick={handlePayFull}
                  disabled={pendingData.totalOutstanding <= 0 || isLoading}
                  className="w-full bg-accent-500 text-neutral-950 hover:bg-accent-400 h-12 font-black uppercase tracking-widest text-[9px] rounded-xl shadow-lg shadow-accent-500/10 active:scale-95 transition-all"
                >
                  {isLoading ? 'Loading...' : 'Settle All Dues'}
                </Button>
                <div className="text-[8px] text-center text-neutral-600 font-bold uppercase tracking-widest mt-4 flex items-center justify-center gap-2">
                   <ShieldCheck size={12} className="text-emerald-500/50" /> Secure Gateway Active
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Payment Methods - Compact */}
          <div className="space-y-3">
            <h3 className="font-black text-[9px] text-neutral-600 uppercase tracking-widest px-1">Saved Gateways</h3>
            <div className="grid grid-cols-1 gap-2">
              {[
                { label: 'Cloud Payments', sub: 'VISA, MC, RUPAY', icon: CreditCard, color: 'text-blue-500/70' },
                { label: 'UPI Instant Hub', sub: 'GPAY, AMAZON PAY', icon: Smartphone, color: 'text-emerald-500/70' },
                { label: 'Net Banking', sub: 'ALL MAJOR BANKS', icon: Building, color: 'text-orange-500/70' }
              ].map((m, i) => (
                <Card key={i} className="bg-neutral-900/50 border border-neutral-800 hover:border-neutral-700 cursor-pointer transition-all group rounded-2xl active:scale-[0.98]">
                  <CardContent className="p-3.5 flex items-center gap-3.5">
                    <div className={cn("w-9 h-9 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition-all", m.color)}>
                      <m.icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black text-[10px] text-neutral-200 uppercase tracking-wide">{m.label}</h4>
                      <p className="text-[8px] uppercase font-bold tracking-widest text-neutral-600 mt-0.5 truncate">{m.sub}</p>
                    </div>
                    <ChevronRight size={14} className="text-neutral-800 group-hover:text-accent-500 transition-colors" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Actions Log */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          <div className="flex justify-between items-center mb-1 px-1">
            <h3 className="font-black text-[9px] text-neutral-600 uppercase tracking-widest">Pending & Recent Actions</h3>
            <button className="text-[9px] uppercase font-black text-accent-400 hover:text-accent-300 tracking-widest underline decoration-1 underline-offset-4">Full History</button>
          </div>
          
          <div className="bg-neutral-900/50 rounded-[2rem] shadow-xl border border-neutral-800/50 overflow-hidden divide-y divide-neutral-800/30">
            {isLoading ? (
              <div className="py-20 text-center">
                <Clock className="animate-spin mx-auto text-accent-500 mb-4" size={32} />
                <p className="text-[10px] font-black uppercase text-neutral-500">Syncing with Ledger...</p>
              </div>
            ) : pendingData.bookings.length > 0 ? pendingData.bookings.map((booking, idx) => {
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  key={booking.id} 
                  className="flex flex-col sm:flex-row justify-between sm:items-center p-4 md:p-5 hover:bg-neutral-850/50 transition-all group relative"
                >
                  <div className="flex items-center gap-4 cursor-pointer flex-1" onClick={() => setSelectedTx(booking)}>
                    <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-700 flex items-center justify-center shrink-0 group-hover:text-accent-500 group-hover:border-accent-500/20 transition-all">
                      <ArrowUpRight size={18} className="group-hover:rotate-45 transition-transform" />
                    </div>
                    <div>
                      <p className="font-black text-xs md:text-sm text-neutral-200 group-hover:text-white transition-colors uppercase italic">{booking.serviceType}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                         <p className="text-[8px] uppercase font-black tracking-widest text-neutral-600">{new Date(booking.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric'})}</p>
                         <span className="w-1 h-1 bg-neutral-800 rounded-full"></span>
                         <p className="text-[8px] uppercase font-black text-neutral-700 tracking-widest">#{booking.id}</p>
                      </div>
                    </div>
                  </div>
                  <div className="sm:text-right flex items-center sm:items-end justify-between sm:justify-center mt-3 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-neutral-800 gap-5">
                    <div className="hidden sm:block">
                      <p className="font-black text-base md:text-lg text-white block tabular-nums tracking-tighter">₦{booking.remainingAmount.toLocaleString()}</p>
                      <Badge className={cn(
                        "mt-1 text-[8px] px-2 py-0 border-none font-black uppercase tracking-widest",
                        booking.paymentStatus === 'full' ? 'bg-emerald-500/10 text-emerald-500' : 
                        booking.paymentStatus === 'partial' ? 'bg-blue-500/10 text-blue-400' : 
                        'bg-orange-500/10 text-orange-400'
                      )}>
                        {booking.paymentStatus}
                      </Badge>
                    </div>

                    {booking.paymentStatus !== 'full' && (
                      <Button 
                        onClick={() => {
                          setPaymentPortal({ open: true, type: `Payment for ${booking.serviceType}`, amount: booking.remainingAmount, targetId: booking.id });
                          setPaymentStep('method');
                        }}
                        className="bg-accent-500 text-neutral-950 hover:bg-accent-400 px-5 h-9 font-black uppercase tracking-widest text-[8px] rounded-lg shadow-lg shadow-accent-500/5 transition-all"
                      >
                        Pay Now
                      </Button>
                    )}
                    
                    {/* Mobile Only Amount Display */}
                    <div className="sm:hidden text-right">
                       <p className="font-black text-lg text-white tabular-nums tracking-tighter">₦{booking.remainingAmount.toLocaleString()}</p>
                       <p className={cn(
                         "text-[7px] font-black uppercase tracking-widest",
                         booking.paymentStatus === 'full' ? 'text-emerald-500' : 
                         booking.paymentStatus === 'partial' ? 'text-blue-400' : 'text-orange-400'
                       )}>{booking.paymentStatus}</p>
                    </div>
                  </div>
                </motion.div>
              );
            }) : (
              <div className="py-20 text-center text-neutral-500">
                <CheckCircle className="mx-auto mb-4 text-emerald-500/20" size={40} />
                <p className="text-[10px] font-black uppercase tracking-widest text-white italic">Zero Dues Recorded</p>
                <p className="text-[8px] font-bold text-neutral-600 uppercase tracking-widest mt-2">You are all caught up with your payments!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction Detail Modal - Scaled Down */}
      <AnimatePresence>
        {selectedTx && (
          <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedTx(null)} className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-neutral-950 border border-neutral-800 w-full max-w-sm rounded-[2rem] overflow-hidden shadow-2xl relative z-10">
              <div className="p-6 border-b border-neutral-900 bg-neutral-900/30 flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent-500 rounded-xl flex items-center justify-center text-neutral-950">
                       <ArrowUpRight size={20} />
                    </div>
                    <div>
                       <h3 className="font-black text-lg text-white uppercase italic leading-none">Receipt</h3>
                       <p className="text-[8px] font-black text-neutral-500 uppercase tracking-widest mt-1">ID #{selectedTx.id}</p>
                    </div>
                 </div>
                 <button onClick={() => setSelectedTx(null)} className="text-neutral-600 hover:text-white transition-colors"><X size={20} /></button>
              </div>
              <div className="p-6 space-y-4">
                 <div className="space-y-3 bg-neutral-900/50 border border-neutral-900 p-5 rounded-2xl">
                    <div className="flex justify-between items-center text-[10px] font-black text-neutral-500 uppercase tracking-widest">
                       <span>Service Unit</span>
                       <span className="text-white">{selectedTx.serviceType}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-black text-neutral-500 uppercase tracking-widest border-t border-neutral-800/50 pt-3">
                       <span className="text-accent-500">Total Dues</span>
                       <span className="text-xl text-white font-black tabular-nums tracking-tighter">₦{selectedTx.totalAmount.toLocaleString()}</span>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-3">
                    <Button onClick={() => alert('Receipt downloaded')} variant="outline" className="h-12 rounded-xl border-neutral-800 text-neutral-500 font-black uppercase tracking-widest text-[8px] hover:text-white">PDF Receipt</Button>
                    <Button className="h-12 rounded-xl bg-accent-500 text-neutral-950 font-black uppercase tracking-widest text-[8px]">Print</Button>
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Payment Portal - Compact */}
      <AnimatePresence>
        {paymentPortal.open && (
          <div className="fixed inset-0 z-[110000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-neutral-950/90 backdrop-blur-3xl" />
            
            <motion.div 
               initial={{ y: 10, opacity: 0 }} 
               animate={{ y: 0, opacity: 1 }} 
               exit={{ y: 10, opacity: 0 }}
               className="bg-neutral-950 border border-neutral-800 w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl relative z-10 border-t-2 border-t-accent-500"
            >
              {paymentStep === 'method' && (
                <div className="p-7 space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                       <h3 className="text-2xl font-black text-white italic leading-none">Checkout</h3>
                       <p className="text-[8px] font-black text-neutral-600 uppercase tracking-widest mt-2">{paymentPortal.type}</p>
                    </div>
                    <button onClick={() => setPaymentPortal({ ...paymentPortal, open: false })} className="text-neutral-600 hover:text-white transition-colors"><X size={20} /></button>
                  </div>

                  <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl text-center">
                     <p className="text-[8px] font-black text-neutral-500 uppercase tracking-widest mb-1.5">Amount Payable</p>
                     <p className="text-3xl font-black text-white italic tracking-tighter">₦{paymentPortal.amount.toLocaleString()}</p>
                  </div>

                  <div className="space-y-2">
                     <button onClick={startPayment} className="w-full h-14 bg-neutral-900 border border-neutral-800 rounded-xl px-4 flex items-center justify-between transition-all group">
                        <div className="flex items-center gap-3">
                           <CreditCard size={18} className="text-accent-500" />
                           <span className="font-black text-xs text-white uppercase italic">Credit Card</span>
                        </div>
                        <ArrowUpRight size={16} className="text-neutral-700" />
                     </button>
                     <button onClick={startPayment} className="w-full h-14 bg-neutral-900 border border-neutral-800 rounded-xl px-4 flex items-center justify-between transition-all group">
                        <div className="flex items-center gap-3">
                           <Building size={18} className="text-emerald-500" />
                           <span className="font-black text-xs text-white uppercase italic">UPI / QR</span>
                        </div>
                        <ArrowUpRight size={16} className="text-neutral-700" />
                     </button>
                  </div>
                  <p className="text-[7px] text-center text-neutral-700 font-bold uppercase tracking-widest">Encrypted Gateways Active</p>
                </div>
              )}

              {paymentStep === 'processing' && (
                <div className="p-12 flex flex-col items-center justify-center text-center space-y-4">
                  <Clock className="w-16 h-16 text-accent-500 animate-spin" strokeWidth={1.5} />
                  <div>
                    <h3 className="text-lg font-black text-white uppercase italic">Processing</h3>
                    <p className="text-[10px] text-neutral-500 font-bold mt-1">Verifying secure channel...</p>
                  </div>
                </div>
              )}

              {paymentStep === 'success' && (
                <div className="p-10 text-center space-y-6">
                   <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-neutral-950 mx-auto shadow-lg shadow-emerald-500/20">
                      <CheckCircle size={32} strokeWidth={2.5} />
                   </div>
                   <div>
                     <h3 className="text-xl font-black text-white italic">Payment Done</h3>
                     <p className="text-[10px] text-neutral-500 font-bold mt-1 uppercase tracking-widest">Transfer Verified</p>
                   </div>
                   <Button onClick={() => setPaymentPortal({ ...paymentPortal, open: false })} className="w-full h-12 bg-white text-black font-black uppercase tracking-widest rounded-xl text-[10px] hover:bg-neutral-200">Done</Button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `
        .bg-neutral-850 { background-color: #121212; }
      `}} />
    </div>
  );
}
