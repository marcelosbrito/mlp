import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cn } from "cn"

const Tabs = ({
  defaultValue,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) => (
  <TabsPrimitive.Root
    data-slot="tabs"
    defaultValue={defaultValue}
    {...props}
  >
    {children}
  </TabsPrimitive.Root>
)

const TabsList = ({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) => (
  <TabsPrimitive.List
    data-slot="tabs-list"
    className={cn(
      "inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground",
      className
    )}
    {...props}
  />
)

const TabsTrigger = ({
  value,
  children,
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Tab> & { value?: string }) => (
  <TabsPrimitive.Tab
    data-slot="tabs-trigger"
    value={value}
    className={cn(
      "inline-flex items-center justify-center rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow",
      className
    )}
    {...props}
  >
    {children}
  </TabsPrimitive.Tab>
)

const TabsContent = ({
  value,
  children,
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Panel> & { value?: string }) => (
  <TabsPrimitive.Panel
    data-slot="tabs-content"
    value={value}
    className={cn(
      "mt-2 ring-offset-background focus-visible:outline-none",
      className
    )}
    {...props}
  >
    {children}
  </TabsPrimitive.Panel>
)

export { Tabs, TabsList, TabsTrigger, TabsContent }
