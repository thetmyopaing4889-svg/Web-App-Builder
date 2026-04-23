import { Link, useLocation, useRoute } from "wouter";
import { useState } from "react";
import { useLogout, useGetMe } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const navItems = [
  { path: "/", label: "Dashboard", labelMm: "မူလစာမျက်နှာ", icon: "⬛" },
  { path: "/generate", label: "Generate", labelMm: "ဓာတ်ပုံဖန်တီး", icon: "⬛" },
  { path: "/characters", label: "Characters", labelMm: "ဇာတ်ကောင်များ", icon: "⬛" },
  { path: "/gallery", label: "Gallery", labelMm: "ပြခန်း", icon: "⬛" },
  { path: "/voice", label: "Voice", labelMm: "အသံ", icon: "⬛" },
  { path: "/video", label: "Video", labelMm: "ဗီဒီယို", icon: "⬛" },
];

function NavItem({ path, label, labelMm }: { path: string; label: string; labelMm: string }) {
  const [isActive] = useRoute(path === "/" ? "/" : `${path}*`);
  return (
    <Link href={path}>
      <div
        data-testid={`nav-${label.toLowerCase()}`}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all ${
          isActive
            ? "bg-primary/20 text-primary border border-primary/30"
            : "text-muted-foreground hover:bg-card hover:text-foreground"
        }`}
      >
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium leading-tight">{label}</span>
          <span className="text-xs opacity-70 font-myanmar leading-tight">{labelMm}</span>
        </div>
      </div>
    </Link>
  );
}

function MobileNav() {
  const mobileItems = navItems.slice(0, 5);
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-sidebar border-t border-sidebar-border flex md:hidden">
      {mobileItems.map((item) => {
        return (
          <Link key={item.path} href={item.path}>
            <div
              data-testid={`mobile-nav-${item.label.toLowerCase()}`}
              className="flex-1 flex flex-col items-center justify-center py-2 px-1 text-center cursor-pointer"
            >
              <span className="text-xs text-muted-foreground">{item.label}</span>
              <span className="text-[10px] text-muted-foreground/70 font-myanmar">{item.labelMm}</span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const logout = useLogout();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleLogout = async () => {
    await logout.mutateAsync();
    queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
    toast({ title: "Logged out" });
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-56 flex-col bg-sidebar border-r border-sidebar-border fixed h-full z-40">
        <div className="p-4 border-b border-sidebar-border">
          <h1 className="text-primary font-bold text-base leading-tight">Myanmar AI</h1>
          <p className="text-muted-foreground text-xs font-myanmar">Content Studio</p>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavItem key={item.path} {...item} />
          ))}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <button
            data-testid="button-logout"
            onClick={handleLogout}
            className="w-full px-4 py-2 text-sm text-muted-foreground hover:text-destructive border border-border hover:border-destructive/50 rounded-lg transition-all"
          >
            Logout / ထွက်
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="fixed top-0 left-0 right-0 z-50 md:hidden bg-sidebar border-b border-sidebar-border flex items-center justify-between px-4 py-3">
        <div>
          <h1 className="text-primary font-bold text-sm">Myanmar AI Studio</h1>
        </div>
        <button
          data-testid="button-logout-mobile"
          onClick={handleLogout}
          className="text-xs text-muted-foreground border border-border rounded px-2 py-1"
        >
          ထွက်
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 md:ml-56 pb-20 md:pb-0 pt-14 md:pt-0 min-h-screen">
        <div className="p-4 md:p-6">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <MobileNav />
    </div>
  );
}
