import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BookMarked, Compass, Home, Leaf, Map, ScanLine } from "lucide-react";
import { useApp } from "../context/AppContext";
import { cn, initials } from "../lib/utils";
import { Logo } from "./Logo";
import { ToastViewport } from "./Toast";
import { buttonStyles } from "./Button";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/identify", label: "Identify", icon: ScanLine },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/library", label: "Library", icon: BookMarked },
  { to: "/map", label: "Map", icon: Map },
];

function AvatarLink({ className }: { className?: string }) {
  const { profile } = useApp();
  return (
    <Link
      to="/profile"
      aria-label="Open profile"
      className={cn(
        "group flex h-10 w-10 items-center justify-center rounded-full border border-sage/30 bg-cream/80 text-[13px] font-semibold tracking-wide transition hover:border-forest hover:bg-forest/10",
        className
      )}
    >
      <span className="transition-transform duration-300 group-hover:scale-105">{initials(profile.name)}</span>
    </Link>
  );
}

function TopNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-sage/20 bg-cream/90 shadow-[0_6px_24px_-20px_rgba(0,0,0,.1)] backdrop-blur-xl" : "bg-cream/80"
      )}
    >
      <div className="container-page flex h-[68px] items-center justify-between gap-4 sm:h-[76px]">
        <Logo />
        <nav className="hidden items-center gap-0.5 md:flex lg:gap-1" aria-label="Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "relative rounded-full px-2.5 py-2 text-[12.5px] font-medium transition-colors lg:px-3.5 lg:text-[13px]",
                  isActive ? "text-forest" : "text-forest/60 hover:text-forest"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  <span
                    className={cn(
                      "absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-forest transition-transform duration-300",
                      isActive ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/identify" className={cn(buttonStyles({ variant: "primary", size: "sm" }), "hidden lg:inline-flex")}>
            <ScanLine className="h-3.5 w-3.5" />
            Scan a plant
          </Link>
          <AvatarLink />
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-sage/20 bg-cream/95 backdrop-blur-xl lg:hidden" aria-label="Mobile navigation">
      <div className="mx-auto grid max-w-md grid-cols-5 px-1.5 pb-1.5 pt-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl text-[9.5px] font-medium transition-colors",
                isActive ? "text-forest" : "text-forest/50"
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "flex h-7 w-10 items-center justify-center rounded-full transition-all duration-300",
                    isActive ? "bg-sage text-forest" : "text-forest/30"
                  )}
                >
                  <item.icon className="h-[17px] w-[17px]" strokeWidth={isActive ? 2.1 : 1.8} />
                </span>
                <span className={cn("leading-none", isActive && "font-semibold")}>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function Footer() {
  const { config } = useApp();
  return (
    <footer className="relative mt-20 overflow-hidden border-t border-sage/10 bg-forest text-cream">
      <div className="container-page relative py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-cream/60">
              Discover plants. Save to your library. Explore the encyclopedia. Map your discoveries.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-cream/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream/60">
              <span className={cn("h-1.5 w-1.5 rounded-full", config?.plantNet ? "bg-sage" : "bg-gold")} />
              {config?.plantNet ? "PlantNet live" : "Demo mode"}
              <span className="text-cream/20">/</span>
              <span>{config?.googleMaps ? "Google Maps" : "OSM preview"}</span>
            </div>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/40">Explore</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-cream/70">
              <li><Link className="link-underline" to="/explore">Plant catalogue</Link></li>
              <li><Link className="link-underline" to="/explore?category=native-india">Native to India</Link></li>
              <li><Link className="link-underline" to="/explore?category=northeast-india">Northeast India</Link></li>
              <li><Link className="link-underline" to="/map">Discovery map</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/40">Herbarium</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-cream/70">
              <li><Link className="link-underline" to="/identify">Identify a plant</Link></li>
              <li><Link className="link-underline" to="/library">My library</Link></li>
              <li><Link className="link-underline" to="/profile">Profile &amp; stats</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-cream/10 pt-6 text-[11px] text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5">
            <Leaf className="h-3.5 w-3.5" /> FloraVision AI · School technology exhibition prototype
          </p>
          <p>Built with React, Express &amp; PlantNet · {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <div className="flex min-h-[100svh] flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-cream"
      >
        Skip to content
      </a>
      <TopNav />
      <main id="main" className="flex-1 pb-20 lg:pb-0">
        {children}
      </main>
      <Footer />
      <BottomNav />
      <ToastViewport />
    </div>
  );
}
