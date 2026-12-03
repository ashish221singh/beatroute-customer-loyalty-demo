import * as React from "react"
import { useMediaQuery } from "../../hooks/use-media-query"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer"

export function ResponsiveModal({
  children,
  open,
  onOpenChange,
}: {
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTitle className="sr-only">Modal</DialogTitle>
        {children}
      </Dialog>
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {children}
    </Drawer>
  )
}

export function ResponsiveModalTrigger({
  className,
  children,
  asChild,
  ...props
}: {
  className?: string
  children: React.ReactNode
  asChild?: boolean
  [key: string]: any
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  // Filter out Figma inspector props
  const validProps = Object.keys(props).reduce((acc, key) => {
    if (!key.startsWith('_fg')) {
      acc[key] = props[key];
    }
    return acc;
  }, {} as Record<string, any>);

  if (isDesktop) {
    return <DialogTrigger className={className} asChild={asChild} {...validProps}>{children}</DialogTrigger>
  }

  return <DrawerTrigger className={className} asChild={asChild} {...validProps}>{children}</DrawerTrigger>
}

export function ResponsiveModalContent({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return (
      <DialogContent className={className}>
        <DialogDescription className="sr-only">Modal Content</DialogDescription>
        {children}
      </DialogContent>
    )
  }

  return (
    <DrawerContent className={className}>
      {children}
    </DrawerContent>
  )
}

export function ResponsiveModalHeader({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return <DialogHeader className={className}>{children}</DialogHeader>
  }

  return <DrawerHeader className={className}>{children}</DrawerHeader>
}

export function ResponsiveModalTitle({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return <DialogTitle className={className}>{children}</DialogTitle>
  }

  return <DrawerTitle className={className}>{children}</DrawerTitle>
}

export function ResponsiveModalDescription({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return <DialogDescription className={className}>{children}</DialogDescription>
  }

  return <DrawerDescription className={className}>{children}</DrawerDescription>
}

export function ResponsiveModalFooter({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  if (isDesktop) {
    return <DialogFooter className={className}>{children}</DialogFooter>
  }

  return <DrawerFooter className={className}>{children}</DrawerFooter>
}

export function ResponsiveModalClose({
  className,
  children,
  ...props
}: {
  className?: string
  children: React.ReactNode
  [key: string]: any
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)")

  // Filter out Figma inspector props
  const validProps = Object.keys(props).reduce((acc, key) => {
    if (!key.startsWith('_fg')) {
      acc[key] = props[key];
    }
    return acc;
  }, {} as Record<string, any>);

  if (isDesktop) {
    return <DialogClose className={className} {...validProps}>{children}</DialogClose>
  }

  return <DrawerClose className={className} {...validProps}>{children}</DrawerClose>
}