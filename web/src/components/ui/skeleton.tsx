import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("artex-skeleton rounded-md bg-muted/75", className)}
      {...props}
    />
  )
}

export { Skeleton }
