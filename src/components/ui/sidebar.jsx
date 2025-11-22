import * as React from "react"
import { cn } from "@/lib/utils"

const SidebarContext = React.createContext()

function SidebarProvider({ children }) {
  const [open, setOpen] = React.useState(true)
  return (
    <SidebarContext.Provider value={{ open, setOpen }}>
      {children}
    </SidebarContext.Provider>
  )
}

function useSidebar() {
  return React.useContext(SidebarContext)
}

function Sidebar({ className, ...props }) {
  const { open } = useSidebar()
  return (
    <aside
      className={cn(
        "h-screen w-64 shrink-0 bg-white border-r transition-transform",
        open ? "translate-x-0" : "-translate-x-full",
        className
      )}
      {...props}
    />
  )
}

function SidebarTrigger({ className, ...props }) {
  const { open, setOpen } = useSidebar()
  return (
    <button
      onClick={() => setOpen(!open)}
      className={cn("p-2 rounded-md border bg-white hover:bg-gray-100", className)}
      {...props}
    >
      ☰
    </button>
  )
}

function SidebarHeader({ className, ...props }) {
  return <div className={cn("p-4 border-b font-semibold", className)} {...props} />
}

function SidebarContent({ className, ...props }) {
  return <div className={cn("flex-1 overflow-y-auto", className)} {...props} />
}

function SidebarFooter({ className, ...props }) {
  return <div className={cn("p-4 border-t text-sm", className)} {...props} />
}

function SidebarGroup({ className, ...props }) {
  return <div className={cn("mt-4", className)} {...props} />
}

function SidebarGroupContent({ className, ...props }) {
  return <div className={cn("space-y-2", className)} {...props} />
}

function SidebarMenu({ className, ...props }) {
  return <ul className={cn("space-y-1", className)} {...props} />
}

function SidebarMenuItem({ className, ...props }) {
  return <li className={cn("", className)} {...props} />
}

function SidebarMenuButton({ className, ...props }) {
  return (
    <button
      className={cn(
        "w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-100 text-left",
        className
      )}
      {...props}
    />
  )
}

export {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
}
