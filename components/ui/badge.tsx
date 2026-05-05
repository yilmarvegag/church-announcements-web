import { cn } from "@/lib/utils"

type BadgeVariant = "default" | "success" | "warning" | "destructive" | "outline"

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variants: Record<BadgeVariant, string> = {
  default:     "bg-brand-50 text-brand-600 border border-brand-200",
  success:     "bg-green-50 text-green-700 border border-green-200",
  warning:     "bg-amber-50 text-amber-700 border border-amber-200",
  destructive: "bg-red-50 text-red-700 border border-red-200",
  outline:     "bg-white text-gray-600 border border-gray-300"
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}