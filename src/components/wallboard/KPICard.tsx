import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  variant?: "blue" | "yellow" | "green" | "grey" | "red" | "default";
  className?: string;
}

export const KPICard = ({
  title,
  value,
  icon: Icon,
  variant = "default",
  className,
}: KPICardProps) => {
  const variantStyles = {
    default: "border-l-4 border-l-slate-400 bg-white",
    blue: "border-l-4 border-l-blue-500 bg-white shadow-sm",
    yellow: "border-l-4 border-l-amber-400 bg-white shadow-sm",
    green: "border-l-4 border-l-emerald-500 bg-white shadow-sm",
    red: "border-l-4 border-l-red-500 bg-white shadow-sm",
    grey: "border-l-4 border-l-slate-300 bg-white shadow-sm",
  };

  const iconColors = {
    default: "text-slate-400 bg-slate-50",
    blue: "text-blue-500 bg-blue-50",
    yellow: "text-amber-500 bg-amber-50",
    green: "text-emerald-500 bg-emerald-50",
    red: "text-red-500 bg-red-50",
    grey: "text-slate-400 bg-slate-50",
  };

  return (
    <div
      className={cn(
        "rounded-md border border-slate-200 p-4 transition-all hover:shadow-md flex items-center justify-between",
        variantStyles[variant],
        className
      )}
    >
      <div className="flex flex-col">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
          {title}
        </span>
        <span className="text-3xl font-bold text-slate-800 tracking-tight">
          {value}
        </span>
      </div>

      {Icon && (
        <div className={cn("p-2.5 rounded-lg", iconColors[variant])}>
          <Icon className="w-5 h-5" strokeWidth={2.5} />
        </div>
      )}
    </div>
  );
};
