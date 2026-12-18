import { Select } from "@base-ui/react/select"
import { ChevronDown } from "lucide-react"
import { cn } from "cn"

// Wrapper so `Select` is usable as a JSX element (raw namespace export isn't).
const SelectRoot = ({
  children,
  ...props
}: React.ComponentProps<typeof Select.Root> & { children?: React.ReactNode }) => (
  <Select.Root {...props}>{children}</Select.Root>
)

const SelectTrigger = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Select.Trigger> & {
  children?: React.ReactNode
}) => (
  <Select.Trigger
    data-slot="select-trigger"
    className={cn(
      "flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >
    {children}
    <Select.Icon>
      <ChevronDown className="size-4 text-muted-foreground" />
    </Select.Icon>
  </Select.Trigger>
)

const SelectValue = ({
  className,
  ...props
}: React.ComponentProps<typeof Select.Value>) => (
  <Select.Value
    data-slot="select-value"
    className={cn("text-sm", className)}
    {...props}
  />
)

const SelectContent = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Select.Popup> & {
  children?: React.ReactNode
}) => (
  <Select.Portal>
    <Select.Positioner>
      <Select.Popup
        data-slot="select-popup"
        className={cn(
          "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md",
          className
        )}
        {...props}
      >
        <Select.List>{children}</Select.List>
      </Select.Popup>
    </Select.Positioner>
  </Select.Portal>
)

const SelectItem = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Select.Item>) => (
  <Select.Item
    data-slot="select-item"
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    {...props}
  >
    <Select.ItemIndicator className="absolute right-2" />
    <Select.ItemText>{children}</Select.ItemText>
  </Select.Item>
)

const SelectSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof Select.Separator>) => (
  <Select.Separator
    data-slot="select-separator"
    className={cn("-mx-1 my-1 h-px bg-muted", className)}
    {...props}
  />
)

export {
  SelectRoot as Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectSeparator,
}
