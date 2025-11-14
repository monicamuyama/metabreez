"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, ExternalLink, Home, Send, ArrowDownLeft, Settings } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ConnectButton } from "@/components/connect-button"
import { useLightning } from "@/components/lightning-provider"


const lightningNavLinks = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Send", href: "/send", icon: Send },
  { name: "Receive", href: "/receive", icon: ArrowDownLeft },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function Navbar() {
  const pathname = usePathname()
  const { walletExists, initialized } = useLightning()
  const showLightningNav = walletExists && initialized

  // Don't show navbar on welcome/create/restore pages
  if (pathname === "/welcome" || pathname === "/create-wallet" || pathname === "/restore-wallet" || pathname === "/") {
    return null
  }
  
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          {/* Mobile menu button */}
          {showLightningNav && (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <div className="flex items-center gap-2 mb-8">
                  <span className="font-bold text-lg">
                    Metabreez
                  </span>
                </div>
                <nav className="flex flex-col gap-4">
                  {lightningNavLinks.map((link) => {
                    const Icon = link.icon
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`flex items-center gap-2 text-base font-medium transition-colors hover:text-primary ${
                          pathname === link.href ? "text-foreground" : "text-foreground/70"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {link.name}
                      </Link>
                    )
                  })}
                  <div className="mt-6 pt-6 border-t">
                    <Button asChild className="w-full">
                      <ConnectButton />
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          )}

          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <span className="hidden font-bold text-xl sm:inline-block">
              Metabreez
            </span>
          </Link>
        </div>
        
        {/* Desktop navigation */}
        {showLightningNav && (
          <nav className="hidden md:flex items-center gap-8">
            {lightningNavLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-primary ${
                    pathname === link.href
                      ? "text-foreground"
                      : "text-foreground/70"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.name}
                </Link>
              )
            })}
            
            <div className="flex items-center gap-3">
              <ConnectButton />
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}