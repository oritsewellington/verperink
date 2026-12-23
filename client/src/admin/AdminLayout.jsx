import { useState } from "react";
import { Link, Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarClock,
  CalendarDays,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Scissors,
  Star,
  X,
} from "lucide-react";
import { api, setAdminToken } from "../lib/api.js";
import { cn } from "../lib/utils.js";
import { useAuth } from "../hooks/useAuth.js";
import { Logo } from "../components/layout/Navbar.jsx";
import Seo from "../components/ui/Seo.jsx";
import { AdminSocketProvider } from "./AdminSocket.jsx";

export const useAdminStats = () =>
  useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => (await api.get("/admin/stats")).data,
    refetchInterval: 60000,
  });

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  {
    to: "/admin/bookings",
    label: "Bookings",
    icon: CalendarDays,
    badge: "pending",
  },
  {
    to: "/admin/chats",
    label: "Live chat",
    icon: MessageSquare,
    badge: "unreadChats",
  },
  { to: "/admin/gallery", label: "Gallery", icon: Images },
  { to: "/admin/services", label: "Services", icon: Scissors },
  { to: "/admin/schedule", label: "Schedule", icon: CalendarClock },
  {
    to: "/admin/reviews",
    label: "Reviews",
    icon: Star,
    badge: "pendingReviews",
  },
];

function Sidebar({ onNavigate }) {
  const { data: stats } = useAdminStats();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const logout = async () => {
    await api.post("/auth/logout").catch(() => {});
    setAdminToken("");
    queryClient.setQueryData(["auth", "me"], null);
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <Logo className="text-2xl" />
        <p className="mt-1 text-xs uppercase tracking-widest text-ash">
          Dashboard
        </p>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {NAV.map(({ to, label, icon: Icon, end, badge }) => {
          const count = badge ? stats?.[badge] : 0;
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                  isActive
                    ? "bg-crimson text-white"
                    : "text-bone/80 hover:bg-smoke/60",
                )
              }
            >
              <Icon className="size-[18px]" />
              <span className="flex-1">{label}</span>
              {count > 0 && (
                <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold text-ink">
                  {count}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-smoke p-3">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ash hover:bg-smoke/60 hover:text-bone"
        >
          <ExternalLink className="size-[18px]" /> View website
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ash hover:bg-smoke/60 hover:text-crimson"
        >
          <LogOut className="size-[18px]" /> Sign out
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { data: user, isLoading } = useAuth();
  const [open, setOpen] = useState(false);

  if (isLoading) return <div className="min-h-dvh bg-ink" />;
  if (!user) return <Navigate to="/admin/login" replace />;

  return (
    <AdminSocketProvider>
      <Seo title="Dashboard" noindex />
      <div className="min-h-dvh bg-ink lg:grid lg:grid-cols-[250px_1fr]">
        <aside className="sticky top-0 hidden h-dvh border-r border-smoke bg-charcoal/50 lg:block">
          <Sidebar />
        </aside>

        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-smoke bg-ink/90 px-4 backdrop-blur lg:hidden">
          <Logo className="text-xl" />
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="rounded-full p-2 hover:bg-smoke"
          >
            <Menu className="size-6" />
          </button>
        </header>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/70"
              onClick={() => setOpen(false)}
            />
            <aside className="absolute inset-y-0 left-0 w-72 bg-charcoal shadow-2xl">
              <button
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="absolute right-3 top-4 rounded-full p-2 text-ash hover:bg-smoke"
              >
                <X className="size-5" />
              </button>
              <Sidebar onNavigate={() => setOpen(false)} />
            </aside>
          </div>
        )}

        <main className="min-w-0 overflow-x-hidden px-4 py-6 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </AdminSocketProvider>
  );
}
