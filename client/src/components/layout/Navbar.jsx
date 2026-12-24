import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Menu, MessageCircle, X } from "lucide-react";
import { brand } from "../../lib/brand.js";
import { openChat } from "../../lib/chatBus.js";
import { cn } from "../../lib/utils.js";
import Button from "../ui/Button.jsx";

export const NAV_LINKS = [
  { to: "/gallery", label: "Gallery" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/aftercare", label: "Aftercare" },
  { to: "/contact", label: "Contact" },
];

export function Logo({ className }) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 whitespace-nowrap font-display text-[1.65rem] leading-none tracking-wide text-bone",
        className,
      )}
    >
      <span>{brand.logo.first}</span>
      <span className="font-script text-[2rem] leading-none text-gold">
        {brand.logo.mark}
      </span>
      <span className="italic text-crimson">{brand.logo.last}</span>
    </span>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled || open
            ? "border-b border-smoke/70 bg-ink/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <nav
          className="container-x flex h-[72px] items-center justify-between"
          aria-label="Main"
        >
          <Link
            to="/"
            aria-label={`${brand.name} home`}
            className="relative z-[60]"
          >
            <Logo />
          </Link>

          <ul className="hidden items-center gap-9 md:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={({ isActive }) =>
                    cn(
                      "text-sm tracking-wide transition-colors hover:text-gold",
                      isActive ? "text-gold" : "text-bone/80",
                    )
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="relative z-[60] flex items-center gap-2">
            <button
              onClick={() => openChat()}
              aria-label="Open live chat"
              className="hidden size-11 items-center justify-center rounded-full text-bone/80 transition-colors hover:bg-smoke hover:text-gold md:flex"
            >
              <MessageCircle className="size-5" />
            </button>
            <Button to="/book" size="sm" className="hidden md:inline-flex">
              Book now
            </Button>
            <button
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex size-11 items-center justify-center rounded-full text-bone hover:bg-smoke md:hidden"
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-ink/98 pt-[72px] md:hidden"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="container-x flex h-full flex-col pb-10 pt-8">
              <ul className="space-y-1">
                {[{ to: "/", label: "Home" }, ...NAV_LINKS].map((l, i) => (
                  <motion.li
                    key={l.to}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.05 }}
                  >
                    <NavLink
                      to={l.to}
                      end={l.to === "/"}
                      className={({ isActive }) =>
                        cn(
                          "block border-b border-smoke/60 py-4 font-display text-4xl",
                          isActive ? "text-gold" : "text-bone",
                        )
                      }
                    >
                      {l.label}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto space-y-3 pt-8">
                <Button to="/book" size="lg" className="w-full">
                  Book a session
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    setOpen(false);
                    openChat();
                  }}
                >
                  <MessageCircle className="size-5" /> Chat with us
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
