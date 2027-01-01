import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087E8B] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99] cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#087E8B] text-white hover:bg-[#066570] shadow-[0_2px_8px_rgba(8,126,139,0.22)]",
        emerald:
          "bg-[#059669] text-white hover:bg-[#047857] shadow-[0_2px_8px_rgba(5,150,105,0.22)]",
        navy:
          "bg-[#102A43] text-white hover:bg-[#1E3A5F] shadow-sm",
        secondary:
          "bg-[#E6F7F2] text-[#066570] hover:bg-[#d1f0e6] border border-[#b7e4d6]",
        outline:
          "border border-[#DCE7EE] bg-white text-[#102A43] hover:bg-[#F3F8FA] hover:border-[#087E8B]/40",
        ghost:
          "text-[#102A43] hover:bg-[#E6F7F2]/70 hover:text-[#087E8B]",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 shadow-xs",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3 text-xs rounded-lg",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#DCE7EE] bg-white shadow-[0_1px_3px_rgba(16,42,67,0.04),0_6px_20px_rgba(16,42,67,0.03)]",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 sm:p-6 pb-3", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-base font-bold tracking-tight text-[#102A43]", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-5 sm:p-6 pt-0", className)} {...props} />;
}

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset whitespace-nowrap",
  {
    variants: {
      variant: {
        emerald: "bg-[#E6F7F2] text-[#047857] ring-[#a7f3d0]",
        teal: "bg-[#e6f4f6] text-[#087E8B] ring-[#b6dde2]",
        amber: "bg-amber-50 text-amber-800 ring-amber-200",
        red: "bg-red-50 text-red-700 ring-red-200",
        slate: "bg-slate-100 text-[#64748B] ring-slate-200",
        navy: "bg-[#102A43] text-white ring-[#102A43]",
        blue: "bg-sky-50 text-sky-800 ring-sky-200",
      },
    },
    defaultVariants: {
      variant: "slate",
    },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-11 w-full rounded-xl border border-[#DCE7EE] bg-white px-3.5 py-2 text-sm text-[#102A43] placeholder:text-[#94A3B8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087E8B] focus-visible:border-[#087E8B] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[96px] w-full rounded-xl border border-[#DCE7EE] bg-white px-3.5 py-2.5 text-sm text-[#102A43] placeholder:text-[#94A3B8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087E8B] focus-visible:border-[#087E8B] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "flex h-11 w-full rounded-xl border border-[#DCE7EE] bg-white px-3.5 py-2 text-sm text-[#102A43] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087E8B] focus-visible:border-[#087E8B] disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Select.displayName = "Select";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-sm font-semibold text-[#102A43] leading-none", className)}
      {...props}
    />
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  if (s === "IN_STOCK" || s === "ACTIVE" || s === "VERIFIED" || s === "PUBLISHED") {
    return (
      <Badge variant="emerald">
        <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
        {s.replace(/_/g, " ")}
      </Badge>
    );
  }
  if (s === "LOW_STOCK" || s === "PENDING" || s === "PENDING_VERIFICATION" || s === "UNDER_REVIEW") {
    return (
      <Badge variant="amber">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        {s.replace(/_/g, " ")}
      </Badge>
    );
  }
  if (s === "OUT_OF_STOCK" || s === "REJECTED" || s === "EXPIRED" || s === "SUSPENDED") {
    return (
      <Badge variant="red">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        {s.replace(/_/g, " ")}
      </Badge>
    );
  }
  if (s === "ON_ORDER") {
    return (
      <Badge variant="teal">
        <span className="h-1.5 w-1.5 rounded-full bg-[#087E8B]" />
        {s.replace(/_/g, " ")}
      </Badge>
    );
  }
  return <Badge variant="slate">{s.replace(/_/g, " ")}</Badge>;
}
