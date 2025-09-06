"use client"

import * as React from "react"
import { ChevronsLeft, ChevronsRight } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

// CONTEXT
// -----------------------------------------------------------------------------

type SidebarContextProps = {
  open: boolean
  setOpen: (open: boolean) => void
}

const SidebarContext = React.createContext<SidebarContextProps>({
  open: true,
  setOpen: () => {},
})

export const useSidebar = () => React.useContext(SidebarContext)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile()
  const [open, setOpen] = React.useState(!isMobile)
  const [isMounted, setIsMounted] = React.useState(false)

  React.useEffect(() => {
    setIsMounted(true)
  }, [])

  React.useEffect(() => {
    setOpen(!isMobile)
  }, [isMobile])

  // Prevents hydration errors
  if (!isMounted) {
    return null;
  }

  return (
    <SidebarContext.Provider value={{ open, setOpen }}>
      {children}
    </SidebarContext.Provider>
  )
}

// SIDEBAR
// -----------------------------------------------------------------------------

type SidebarProps = React.HTMLAttributes<HTMLDivElement>

export const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(({ className, children, ...props }, ref) => {
  const { open } = useSidebar()
  return (
    <div
      ref={ref}
      className={cn(
        "relative z-20 flex h-full shrink-0 flex-col border-r bg-card text-card-foreground transition-[width,min-width] duration-300 ease-in-out",
        open ? "w-64 min-w-64" : "w-[4.5rem] min-w-[4.5rem]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
})
Sidebar.displayName = "Sidebar"

// SIDEBAR INSET
// -----------------------------------------------------------------------------

type SidebarInsetProps = React.HTMLAttributes<HTMLDivElement>

export const SidebarInset = React.forwardRef<HTMLDivElement, SidebarInsetProps>(({ className, ...props }, ref) => {
  const { open } = useSidebar()
  return (
    <div
      ref={ref}
      className={cn(
        "flex h-full flex-col transition-[margin-left] duration-300 ease-in-out",
        open ? "sm:ml-64" : "sm:ml-[4.5rem]",
        className
      )}
      {...props}
    />
  )
})
SidebarInset.displayName = "SidebarInset"

// SIDEBAR HEADER
// -----------------------------------------------------------------------------

type SidebarHeaderProps = React.HTMLAttributes<HTMLDivElement> & {
  closeOnMobile?: boolean
}

export const SidebarHeader = React.forwardRef<HTMLDivElement, SidebarHeaderProps>(
  ({ className, closeOnMobile = true, ...props }, ref) => {
    const isMobile = useIsMobile()
    const { open, setOpen } = useSidebar()
    return (
      <div
        ref={ref}
        className={cn(
          "relative flex h-14 shrink-0 items-center justify-between border-b px-4 transition-all duration-300 ease-in-out",
          !open && "px-0",
          className
        )}
        {...props}
      >
        {props.children}
        {open && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  onClick={() => setOpen(false)}
                >
                  <ChevronsLeft />
                  <span className="sr-only">Toggle Sidebar</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>Collapse sidebar</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
        {closeOnMobile && isMobile && open && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-1/2 z-30 -translate-y-1/2"
            onClick={() => setOpen(false)}
          >
            <ChevronsLeft />
            <span className="sr-only">Toggle Sidebar</span>
          </Button>
        )}
      </div>
    )
  }
)
SidebarHeader.displayName = "SidebarHeader"

// SIDEBAR CONTENT
// -----------------------------------------------------------------------------

type SidebarContentProps = React.HTMLAttributes<HTMLDivElement> & {
  asChild?: boolean
}

export const SidebarContent = React.forwardRef<HTMLDivElement, SidebarContentProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? "div" : "div"
    return (
      <Comp
        ref={ref}
        className={cn("flex h-full flex-col overflow-y-auto overflow-x-hidden py-2", className)}
        {...props}
      />
    )
  }
)
SidebarContent.displayName = "SidebarContent"

// SIDEBAR FOOTER
// -----------------------------------------------------------------------------

type SidebarFooterProps = React.HTMLAttributes<HTMLDivElement>

export const SidebarFooter = React.forwardRef<HTMLDivElement, SidebarFooterProps>(({ className, ...props }, ref) => {
  const { open } = useSidebar()
  return (
    <div
      ref={ref}
      className={cn(
        "mt-auto flex shrink-0 items-center gap-3 whitespace-nowrap border-t p-4 transition-all duration-300 ease-in-out",
        !open && "p-0",
        className
      )}
      {...props}
    >
      <div className={cn("flex w-full items-center gap-3", !open && "justify-center")}>{props.children}</div>
    </div>
  )
})
SidebarFooter.displayName = "SidebarFooter"

// SIDEBAR MENU
// -----------------------------------------------------------------------------

type SidebarMenuProps = React.HTMLAttributes<HTMLUListElement>

export const SidebarMenu = React.forwardRef<HTMLUListElement, SidebarMenuProps>(({ className, ...props }, ref) => (
  <ul ref={ref} className={cn("space-y-1 px-2", className)} {...props} />
))
SidebarMenu.displayName = "SidebarMenu"

// SIDEBAR MENU ITEM
// -----------------------------------------------------------------------------

type SidebarMenuItemProps = React.HTMLAttributes<HTMLLIElement>

export const SidebarMenuItem = React.forwardRef<HTMLLIElement, SidebarMenuItemProps>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("", className)} {...props} />
))
SidebarMenuItem.displayName = "SidebarMenuItem"

// SIDEBAR MENU BUTTON
// -----------------------------------------------------------------------------

type SidebarMenuButtonProps = ButtonProps & {
  isActive?: boolean
  tooltip?: React.ReactNode
}

export const SidebarMenuButton = React.forwardRef<HTMLButtonElement, SidebarMenuButtonProps>(
  ({ isActive, tooltip, ...props }, ref) => {
    const { open } = useSidebar()

    if (!open) {
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                ref={ref}
                variant={isActive ? "secondary" : "ghost"}
                size="icon"
                className="w-full"
                {...props}
              />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>{tooltip}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )
    }

    return (
      <Button
        ref={ref}
        variant={isActive ? "secondary" : "ghost"}
        className="w-full justify-start"
        {...props}
      />
    )
  }
)
SidebarMenuButton.displayName = "SidebarMenuButton"

// SIDEBAR TRIGGER
// -----------------------------------------------------------------------------

type SidebarTriggerProps = React.HTMLAttributes<HTMLButtonElement>

export const SidebarTrigger = React.forwardRef<HTMLButtonElement, SidebarTriggerProps>(({ className, ...props }, ref) => {
  const { open, setOpen } = useSidebar()
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      className={cn(className)}
      onClick={() => setOpen(!open)}
      {...props}
    >
      {open ? <ChevronsLeft /> : <ChevronsRight />}
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  )
})
SidebarTrigger.displayName = "SidebarTrigger"
