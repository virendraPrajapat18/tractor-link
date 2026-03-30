import { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Briefcase, Navigation2, CheckCircle, Fuel, User, LogOut, Tractor, Bell, ChevronRight, Menu, ListCollapse, CheckCircle2, AlertCircle, MessageSquare, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function OperatorLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [showNotifications, setShowNotifications] = useState(false);
  const sidebarRef = useRef(null);
  const notificationRef = useRef(null);
  const operatorName = user?.name || "Raju";

  const notifications = [
    { id: 1, title: 'New Job Assigned', message: 'Tractor #T24 assigned for Plot 88', time: '5m ago', icon: Briefcase, color: 'text-accent-400', unread: true },
    { id: 2, title: 'Fuel Alert', message: 'Fuel level dropped below 15%', time: '1h ago', icon: AlertCircle, color: 'text-red-400', unread: true },
    { id: 3, title: 'System Check', message: 'Diagnostic check passed for all units', time: '4h ago', icon: CheckCircle2, color: 'text-emerald-400', unread: false },
  ];

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Click outside to close notifications
  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { icon: Briefcase, label: 'Jobs', path: '/operator' },
    { icon: Navigation2, label: 'Nav', path: '/operator/navigation' },
    { icon: CheckCircle, label: 'Status', path: '/operator/status' },
    { icon: Fuel, label: 'Fuel', path: '/operator/fuel' },
    { icon: User, label: 'Profile', path: '/operator/profile' },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-neutral-950 font-sans text-neutral-100 selection:bg-accent-500/30 overflow-hidden">
      
      {/* --- SIDEBAR (Mirrors FarmerLayout) --- */}
      <aside 
        ref={sidebarRef}
        className={cn(
          "bg-neutral-900 border-r border-neutral-800 flex flex-col transition-all duration-300 ease-in-out h-screen fixed lg:sticky top-0 z-50 shadow-2xl overflow-hidden",
          isSidebarOpen ? "w-[240px] translate-x-0" : "w-[240px] lg:w-20 -translate-x-[240px] lg:translate-x-0"
        )}
      >
        <div className="h-20 flex items-center justify-center border-b border-neutral-800 shrink-0 px-4 overflow-hidden">
          <div className={cn("flex items-center transition-all", isSidebarOpen ? "gap-3 w-full opacity-100" : "justify-center opacity-0 lg:opacity-100 w-0 lg:w-auto")}>
            <div className="w-10 h-10 bg-accent-500 rounded-xl flex items-center justify-center text-black font-black shrink-0 shadow-[0_0_15px_rgba(234,179,8,0.4)]">
              <Tractor size={24} className="transform -scale-x-100" />
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <span className="font-black text-lg text-white tracking-tight whitespace-nowrap leading-none block uppercase">TractorLink</span>
                <span className="text-[10px] text-accent-400 uppercase tracking-widest font-bold leading-none mt-1">Operator Pro</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto px-2 py-8 space-y-1.5 scrollbar-hide">
          <p className={cn("px-4 text-[10px] font-bold text-neutral-500 uppercase tracking-widest transition-all", isSidebarOpen ? "mb-4 opacity-100" : "opacity-0 h-0 overflow-hidden mb-0")}>Core Controls</p>
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} title={!isSidebarOpen ? item.label : undefined} className={cn(
                "flex items-center rounded-xl text-sm font-semibold transition-all uppercase tracking-wide",
                isSidebarOpen ? "px-4 py-3.5 gap-3.5" : "justify-center py-3.5",
                isActive
                  ? "bg-neutral-800 text-accent-400 shadow-inner border border-neutral-700/50" 
                  : "text-neutral-400 hover:bg-neutral-800/50 hover:text-white border border-transparent"
              )}>
                <item.icon size={isActive ? 20 : 18} className={isActive ? "text-accent-400" : "text-neutral-500"} />
                {isSidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
              </Link>
            )
          })}
        </div>
        
        <div className="p-4 mt-auto border-t border-neutral-800 space-y-3">
          <button onClick={logout} className={cn(
             "flex items-center text-neutral-400 hover:text-white transition-colors w-full",
             isSidebarOpen ? "px-4 py-3 gap-2 font-semibold text-sm justify-center" : "justify-center py-3"
           )}>
            <LogOut size={18} /> {isSidebarOpen && "Sign Out"}
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        
        {/* --- TOP NAVBAR (Mirrors FarmerLayout) --- */}
        <header className="hidden md:flex h-16 bg-neutral-900/80 backdrop-blur-md border-b border-neutral-800 items-center justify-between px-6 z-20 shrink-0 shadow-sm">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="p-2.5 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-xl text-neutral-400 hover:text-white transition-all shadow-inner active:scale-95"
            >
              <ListCollapse size={18} strokeWidth={2.5} />
            </button>
            <div className="flex items-center gap-3 text-sm text-neutral-400 font-medium">
                 <span className="text-neutral-100 font-bold capitalize tracking-wide italic uppercase">
                    {location.pathname.split('/').pop() || 'JOBS'}
                 </span>
            </div>
          </div>
          
          <div className="flex items-center gap-5 text-sm">
            <div ref={notificationRef} className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={cn(
                  "relative p-2 transition-colors rounded-full",
                  showNotifications ? "bg-neutral-800 text-accent-400" : "text-neutral-400 hover:text-accent-400 hover:bg-neutral-800"
                )}
              >
                <Bell size={20} strokeWidth={2.5} />
                {notifications.some(n => n.unread) && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-neutral-900 shadow-sm"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-[320px] bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl z-50 overflow-hidden origin-top-right"
                  >
                    <div className="p-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-800/50">
                      <h3 className="font-black text-[10px] uppercase tracking-widest text-white">System Logs</h3>
                      <button onClick={() => setShowNotifications(false)} className="text-neutral-600 hover:text-white"><X size={14} /></button>
                    </div>
                    <div className="max-h-[350px] overflow-y-auto scrollbar-hide">
                      {notifications.map((n) => (
                        <div key={n.id} className={cn(
                          "p-4 border-b border-neutral-800/50 hover:bg-neutral-800/50 transition-colors cursor-pointer group",
                          n.unread && "bg-accent-500/[0.02]"
                        )}>
                          <div className="flex gap-4">
                            <div className={cn("w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center shrink-0 group-hover:border-neutral-700 transition-colors", n.color)}>
                              <n.icon size={16} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start mb-0.5">
                                <p className="text-xs font-black text-white group-hover:text-accent-400 transition-colors italic">{n.title}</p>
                                <span className="text-[9px] font-bold text-neutral-600 whitespace-nowrap">{n.time}</span>
                              </div>
                              <p className="text-[11px] text-neutral-400 leading-tight line-clamp-2 font-medium">{n.message}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 bg-neutral-800/30 text-center">
                      <button className="text-[9px] uppercase font-black text-neutral-500 hover:text-white transition-colors">Clear All Logouts</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="h-6 w-px bg-neutral-800"></div>
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="text-right hidden sm:block">
                <p className="font-black text-neutral-100 leading-none group-hover:text-accent-400 transition-colors italic uppercase text-xs">Op. {operatorName}</p>
                <p className="text-[10px] text-neutral-500 font-semibold mt-1 uppercase tracking-widest leading-none">{user?.email || 'Fleet Unit #T24'}</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-neutral-800 flex items-center justify-center text-accent-500 font-black border border-neutral-700 shadow-sm transition-all group-hover:border-accent-500/50">
                {operatorName.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto relative scrollbar-hide h-full">
            {/* Subtle grid bg consistent with other panels */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.01]" style={{ backgroundImage: 'radial-gradient(circle at center, white 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            <div className="w-full h-full relative z-10 pb-24 md:pb-0">
               <Outlet />
            </div>
        </div>

        {/* --- MOBILE BOTTOM NAVIGATION --- */}
        <nav 
          className="md:hidden fixed bottom-0 w-full bg-neutral-900 border-t border-neutral-800 flex justify-around pt-3 pb-2 px-1 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]"
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center gap-1 min-w-[56px] px-1 py-1 rounded-xl transition-all",
                  isActive ? "text-accent-400 -translate-y-1" : "text-neutral-500 hover:text-neutral-300"
                )}
              >
                <div className={cn("transition-transform", isActive ? "drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]" : "")}>
                   <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={cn(
                  "text-[9px] tracking-widest uppercase mt-1 transition-all text-center leading-none",
                  isActive ? "font-black" : "font-bold opacity-70"
                )}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </main>

    </div>
  );
}
