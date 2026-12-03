import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "brand"
    | "emerald"
    | "amber"
    | "blue"
    | "slate"
    | "rose"
    | "purple"
    | "secondary"
    | "success"
    | "warning"
    | "danger"
    | "outline";
  size?: "sm" | "md";
}

export function Badge({ className, variant = "brand", size = "md", children, ...props }: BadgeProps) {
  const variantStyles: Record<string, string> = {
    brand: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    amber: "bg-amber-50 text-amber-700 border-amber-200/70",
    warning: "bg-amber-50 text-amber-700 border-amber-200/70",
    blue: "bg-blue-50 text-blue-700 border-blue-200/70",
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    secondary: "bg-slate-100 text-slate-700 border-slate-200",
    outline: "bg-transparent text-slate-700 border-slate-300",
    rose: "bg-rose-50 text-rose-700 border-rose-200/70",
    danger: "bg-rose-50 text-rose-700 border-rose-200/70",
    purple: "bg-purple-50 text-purple-700 border-purple-200/70",
  };

  const sizeStyles = {
    sm: "text-[11px] px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full border tracking-wide",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
