import { cn } from '../../lib/utils';

export function Badge({ children, variant = "default", className }) {
  const variants = {
    default: "bg-neutral-700 text-neutral-300 border border-neutral-600",
    primary: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    success: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    warning: "bg-accent-500/10 text-accent-400 border border-accent-500/20",
    danger: "bg-red-500/10 text-red-400 border border-red-500/20",
    outline: "text-neutral-400 border border-neutral-700"
  };

  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded-lg text-[9px] font-black tracking-[0.1em] uppercase shadow-sm",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}
