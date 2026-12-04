import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "cn"

const Progress = ({
  className,
  value = 0,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & { value?: number }) => (
  <ProgressPrimitive.Root
    data-slot="progress"
    className={cn(
      "relative overflow-hidden rounded-full h-2 bg-muted",
      className
    )}
    value={value}
    {...props}
  >
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={cn("h-full w-full flex-1 bg-primary transition-all")}
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </ProgressPrimitive.Root>
)

export { Progress }
