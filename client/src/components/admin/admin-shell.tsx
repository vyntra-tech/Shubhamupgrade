import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Palette,
  Share2,
  ShieldCheck,
  UserCog,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/shared/logo-mark";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}

const ADMIN_LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/links", label: "Manage Links", icon: Link2 },
  { href: "/admin/profile", label: "Profile Settings", icon: UserCog },
  { href: "/admin/social-links", label: "Social Links", icon: Share2 },
  { href: "/admin/appearance", label: "Appearance Settings", icon: Palette },
  { href: "/admin/account", label: "Account Settings", icon: ShieldCheck },
];

export function AdminShell({ adminName, adminEmail, children }: AdminShellProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            <LogoMark className="h-8 w-8 shrink-0" />
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#0F172A]">
                  Shubham Upgrade
                </p>
                <p className="text-[11px] font-medium text-[#FF6B00]">Admin Panel</p>
              </div>
            )}
          </Link>

          {!isMobile ? (
            <button
              type="button"
              onClick={() => setCollapsed((p) => !p)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation drawer"
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="space-y-1 p-3" aria-label="Admin Navigation">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => isMobile && setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#FFF0E5] text-[#FF6B00]"
                    : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#E2E8F0] p-3 space-y-2">
        {(!collapsed || isMobile) && (
          <div className="rounded-xl bg-[#F8FAFC] px-3 py-2 border border-[#E2E8F0]">
            <p className="truncate text-xs font-semibold text-[#0F172A]">{adminName}</p>
            <p className="truncate text-[11px] text-[#64748B]">{adminEmail}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && (
            <span>{loggingOut ? "Signing out..." : "Logout"}</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <aside
        className={`hidden lg:block shrink-0 border-r border-[#E2E8F0] bg-white transition-all duration-200 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/40"
          onClick={() => setMobileOpen(false)}
        >
          <aside className="w-72 max-w-[85vw] h-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white/95 backdrop-blur px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg border border-[#E2E8F0] p-2 text-[#0F172A] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#0F172A]">
              Shubham Upgrade Dashboard
            </span>
          </div>

          <a href="/" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Website
            </Button>
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
