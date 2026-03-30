import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { LayoutDashboard, Compass, Radio, Calendar, Users, ListCollapse, TrendingUp, SettingsIcon, LogOut, ChevronRight, Bell, Tractor, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [showNotifications, setShowNotifications] = useState(false);
  const { user, logout } = useAuth();
  const notificationRef = useRef(null);
  const sidebarRef = useRef(null);

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname]);

  // Handle click outside to close sidebar on mobile
  useEffect(() => {
    function handleClickOutside(event) {
      if (window.innerWidth < 1024 && sidebarRef.current && !sidebarRef.current.contains(event.target) && isSidebarOpen) {
        // Also check if we didn't click the toggle button
        const toggleBtn = document.getElementById('sidebar-toggle');
        if (toggleBtn && !toggleBtn.contains(event.target)) {
          setIsSidebarOpen(false);
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSidebarOpen]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const notifications = [
    { id: 1, title: 'New Booking', message: 'Farmer Ramesh booked a Mahindra 575 DI', time: '2 min ago', icon: CheckCircle2, color: 'text-emerald-400', unread: true },
    { id: 2, title: 'Low Fuel Alert', message: 'Unit #T24 is below 15% fuel threshold', time: '15 min ago', icon: AlertCircle, color: 'text-red-400', unread: true },
    { id: 3, title: 'Payment Received', message: '₦4,500 received from Sanjay Kumar', time: '1 hour ago', icon: MessageSquare, color: 'text-accent-400', unread: false },
  ];

  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const primaryNav = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: Compass, label: 'Dispatch Hub', path: '/admin/dispatch' },
    { icon: Radio, label: 'Live Tracking', path: '/admin/tracking' },
  ];

  const managementNav = [
    { icon: Calendar, label: 'Bookings', path: '/admin/bookings' },
    { icon: Users, label: 'Farmers', path: '/admin/farmers' },
    { icon: ListCollapse, label: 'Payments', path: '/admin/payments' },
    { icon: TrendingUp, label: 'Reports', path: '/admin/reports' },
  ];

  const renderNavSection = (title, items) => (
    <div className="mb-6">
      <p className={cn("px-4 text-[10px] font-bold text-neutral-500 uppercase tracking-widest transition-all duration-300", isSidebarOpen ? "mb-3 opacity-100" : "opacity-0 h-0 overflow-hidden mb-0")}>{title}</p>
      <div className="space-y-1.5 px-2">
        {items.map(item => {
          const isActive = location.pathname === item.path || (item.path.includes('settings') && location.pathname.includes('settings'));
          return (
            <Link key={item.path} to={item.path} title={!isSidebarOpen ? item.label : undefined} className={cn(
              "flex items-center rounded-xl text-sm transition-all group font-semibold uppercase tracking-wide",
              isSidebarOpen ? "px-3 py-3 gap-3" : "justify-center py-3",
              isActive
                ? "bg-neutral-800 text-accent-400 shadow-inner border border-neutral-700/50" 
                : "text-neutral-400 hover:bg-neutral-800/50 hover:text-white border border-transparent"
            )}>
              <item.icon size={isSidebarOpen ? 18 : 22} className={
                isActive ? "text-accent-400 shrink-0" : "text-neutral-500 group-hover:text-neutral-300 shrink-0"
              } />
              {isSidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
            </Link>
          )
        })}
      </div>
    </div>
  );

  return (
    <div className="flex bg-neutral-950 min-h-screen font-sans text-neutral-100 selection:bg-accent-500/30">
      
      {/* Overlay for mobile when sidebar is open */}
      {isSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-in fade-in duration-300"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Dark Sidebar Section */}
      <aside 
        ref={sidebarRef}
        className={cn(
          "bg-neutral-900 border-r border-neutral-800 flex flex-col transition-all duration-300 ease-in-out h-screen fixed lg:sticky top-0 z-50 shadow-2xl overflow-hidden",
          isSidebarOpen ? "w-[240px] translate-x-0" : "w-[240px] lg:w-20 -translate-x-[240px] lg:translate-x-0"
        )}
      >
        <div className="h-20 flex items-center justify-center border-b border-neutral-800 shrink-0 px-4 overflow-hidden">
          <div className={cn("flex items-center transition-all", isSidebarOpen ? "gap-3 w-full opacity-100" : "justify-center opacity-0 lg:opacity-100 w-0 lg:w-auto")}>
            <div className="w-10 h-10 bg-accent-500 rounded-xl flex items-center justify-center text-black font-black shrink-0 shadow-[0_0_15px_rgba(234,179,8,0.4)] transition-transform group-hover:scale-110">
              <Tractor size={24} className="transform -scale-x-100" />
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <span className="font-black text-lg text-white tracking-tight whitespace-nowrap leading-none block">TractorLink</span>
                <span className="text-[10px] flex items-center gap-1.5 text-accent-400 font-bold uppercase tracking-widest mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-500 animate-pulse"></span>
                  Admin HQ
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6 overflow-x-hidden scrollbar-hide">
          {renderNavSection('Core', primaryNav)}
          {renderNavSection('Management', managementNav)}
          
          <div className="mb-6">
            <p className={cn("px-4 text-[10px] font-bold text-neutral-500 uppercase tracking-widest transition-all duration-300", isSidebarOpen ? "mb-3 opacity-100" : "opacity-0 h-0 overflow-hidden mb-0")}>Configuration</p>
            <div className="space-y-1.5 px-2">
               <Link to="/admin/settings/fuel" title={!isSidebarOpen ? "Settings" : undefined} className={cn(
                  "flex items-center rounded-xl text-sm transition-all group font-semibold uppercase tracking-wide",
                  isSidebarOpen ? "px-3 py-3 gap-3" : "justify-center py-3",
                  location.pathname.includes('/settings')
                    ? "bg-neutral-800 text-accent-400 shadow-inner border border-neutral-700/50" 
                    : "text-neutral-400 hover:bg-neutral-800/50 hover:text-white border border-transparent"
                )}>
                  <SettingsIcon size={isSidebarOpen ? 18 : 22} className={location.pathname.includes('/settings') ? "text-accent-400 shrink-0" : "text-neutral-500 group-hover:text-neutral-300 shrink-0"} />
                  {isSidebarOpen && <span className="whitespace-nowrap">Settings</span>}
                </Link>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-neutral-800">
           <button onClick={logout} className={cn(
             "flex items-center text-neutral-400 hover:text-white rounded-xl transition-colors w-full",
             isSidebarOpen ? "px-4 py-3 gap-2 font-bold text-sm" : "justify-center py-3"
           )} title="Sign Out">
             <LogOut size={isSidebarOpen ? 18 : 22} className="shrink-0" />
             {isSidebarOpen && <span>Sign Out</span>}
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Dynamic App Header */}
        <header className="h-16 bg-neutral-900/80 backdrop-blur-md border-b border-neutral-800 flex items-center justify-between px-4 sm:px-6 z-40 shrink-0 shadow-sm sticky top-0">
          <div className="flex items-center gap-3 sm:gap-4">
            <button 
              id="sidebar-toggle"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="p-2.5 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-xl text-neutral-400 hover:text-white transition-all shadow-inner active:scale-95"
            >
              <ListCollapse size={18} strokeWidth={2.5} />
            </button>
            
            <div className="hidden sm:flex items-center gap-2 text-sm text-neutral-400 font-medium">
              <span>Terminal</span>
              <ChevronRight size={14} className="text-neutral-600" />
              <span className="text-neutral-100 font-bold capitalize tracking-wide">
                {location.pathname.split('/').pop() === 'admin' ? 'Overview' : location.pathname.split('/').pop()}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-sm relative">
            <div ref={notificationRef} className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={cn(
                  "relative p-2 bg-neutral-800 hover:bg-neutral-700 border transition-all rounded-xl",
                  showNotifications ? "border-accent-500 text-accent-400 shadow-[0_0_15px_rgba(234,179,8,0.2)]" : "border-neutral-700 text-neutral-400 hover:text-accent-400"
                )}
              >
                <Bell size={20} strokeWidth={2.5} />
                {notifications.some(n => n.unread) && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-neutral-900 shadow-sm animate-pulse"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-[320px] sm:w-[380px] bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200 origin-top-right">
                  <div className="p-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-800/50">
                    <h3 className="font-black text-xs uppercase tracking-widest text-white">Notifications</h3>
                    <button className="text-[10px] uppercase font-black text-accent-500 hover:text-white transition-colors">Mark all read</button>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto scrollbar-hide">
                    {notifications.length > 0 ? notifications.map((n) => (
                      <div key={n.id} className={cn(
                        "p-4 border-b border-neutral-800/50 hover:bg-neutral-800/50 transition-colors cursor-pointer group",
                        n.unread && "bg-accent-500/[0.02]"
                      )}>
                        <div className="flex gap-4">
                          <div className={cn("w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center shrink-0 group-hover:border-neutral-700 transition-colors", n.color)}>
                            <n.icon size={18} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-0.5">
                              <p className="text-sm font-black text-white group-hover:text-accent-400 transition-colors">{n.title}</p>
                              <span className="text-[10px] font-bold text-neutral-600 whitespace-nowrap">{n.time}</span>
                            </div>
                            <p className="text-xs text-neutral-400 leading-relaxed line-clamp-2">{n.message}</p>
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div className="p-10 text-center">
                        <p className="text-xs font-bold text-neutral-600 uppercase tracking-widest">No new alerts</p>
                      </div>
                    )}
                  </div>
                  <div className="p-3 bg-neutral-800/30 text-center">
                    <button className="text-[10px] uppercase font-black text-neutral-500 hover:text-white transition-colors">See all alerts</button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="h-6 w-px bg-neutral-800 hidden sm:block"></div>
            
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="text-right hidden lg:block">
                <p className="font-bold text-neutral-100 leading-none group-hover:text-accent-400 transition-colors">{user?.name || 'Admin User'}</p>
                <p className="text-[10px] text-neutral-500 font-semibold mt-1 tracking-widest uppercase">{user?.email || 'Central Command'}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-neutral-800 flex items-center justify-center text-accent-400 font-black border border-neutral-700 shadow-sm group-hover:border-accent-500/50 group-hover:shadow transition-all shrink-0">
                {(user?.name || 'A').charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-y-auto relative scrollbar-hide">
          {/* Subtle noise/grid background overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(circle at center, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
          <div className="p-4 lg:p-8 max-w-[1600px] mx-auto min-h-full relative z-10">
            <Outlet />
          </div>
        </div>
      </main>

    </div>
  );
}
