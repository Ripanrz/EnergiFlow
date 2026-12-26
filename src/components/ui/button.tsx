import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "sm" | "md"; children: ReactNode };
export function Button({ variant = "primary", size = "md", className, children, ...props }: Props) {
  const variants = { primary: "bg-sky-600 text-white shadow-sm hover:bg-sky-700 focus-visible:ring-sky-500", secondary: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-400", ghost: "text-slate-600 hover:bg-slate-100 focus-visible:ring-slate-400", danger: "bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500" };
  return <button className={cn("inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", size === "sm" ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm", variants[variant], className)} {...props}>{children}</button>;
}
