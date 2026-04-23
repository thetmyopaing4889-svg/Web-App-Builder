import { Link, useLocation } from "wouter";
import { useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard,
  Wand2,
  Users,
  Images,
  Mic2,
  Video,
  LogOut,
  Sparkles,
  Scissors,
} from "lucide-react";

const navItems = [
  { path: "/", label: "Dashboard", labelMm: "မူလစာမျက်နှာ", icon: LayoutDashboard },
  { path: "/generate", label: "Generate", labelMm: "ဓာတ်ပုံဖန်တီး", icon: Wand2 },
  { path: "/characters", label: "Characters", labelMm: "ဇာတ်ကောင်", icon: Users },
  { path: "/gallery", label: "Gallery", labelMm: "ပြခန်း", icon: Images },
  { path: "/voice", label: "Voice", labelMm: "အသံ TTS", icon: Mic2 },
  { path: "/video", label: "Video", labelMm: "ဗီဒီယို", icon: Video },
  { path: "/tools", label: "Tools", labelMm: "ကိရိယာ", icon: Scissors },
];

function NavItem({ path, label, labelMm, icon: Icon }: { path: string; label: string; labelMm: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }) {
  const [location] = useLocation();
  const isActive = path === "/" ? location === "/" : location.startsWith(path);

  return (
    <Link href={path}>
      <div
        data-testid={`nav-${label.toLowerCase()}`}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all group ${
          isActive
            ? "bg-primary/15 text-primary border border-primary/20 shadow-sm shadow-primary/10"
            : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
        }`}
      >
        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
          isActive ? "bg-primary/20" : "bg-white/5 group-hover:bg-white/8"
        }`}>
          <Icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} strokeWidth={isActive ? 2 : 1.5} />
        </div>
        <div className="flex flex-col min-w-0">
          <span className={`text-sm leading-tight font-medium ${isActive ? "text-primary" : ""}`}>{label}</span>
          <span className="text-[10px] opacity-50 font-myanmar leading-tight">{labelMm}</span>
        </div>
        {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
      </div>
    </Link>
  );
}

function MobileNav() {
  const [location] = useLocation();
  const mobileItems = navItems.slice(0, 5);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="mx-2 mb-2 bg-card/90 backdrop-blur-xl border border-border/60 rounded-2xl shadow-xl shadow-black/40">
        <div className="flex">
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === "/" ? location === "/" : location.startsWith(item.path);
            return (
              <Link key={item.path} href={item.path}>
                <div
                  data-testid={`mobile-nav-${item.label.toLowerCase()}`}
                  className="flex-1 flex flex-col items-center justify-center py-3 px-1 cursor-pointer"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-0.5 transition-all ${
                    isActive ? "bg-primary/20" : ""
                  }`}>
                    <Icon className={`w-4 h-4 transition-all ${isActive ? "text-primary" : "text-muted-foreground"}`} strokeWidth={isActive ? 2 : 1.5} />
                  </div>
                  <span className={`text-[9px] font-medium transition-all ${isActive ? "text-primary" : "text-muted-foreground/60"}`}>
                    {item.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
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
      <aside className="hidden md:flex w-60 flex-col fixed h-full z-40 border-r border-border/50">
        <div className="absolute inset-0 bg-sidebar/80 backdrop-blur-sm" />
        <div className="relative flex flex-col h-full">
          {/* Logo */}
          <div className="p-4 pb-3 border-b border-border/40">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4.5 h-4.5 text-primary" strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="text-sm font-bold text-foreground leading-tight">Myanmar AI</h1>
                <p className="text-[10px] text-muted-foreground/60 font-myanmar">Content Studio</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
            {navItems.map((item) => (
              <NavItem key={item.path} {...item} />
            ))}
          </nav>

          {/* Logout */}
          <div className="p-3 border-t border-border/40">
            <button
              data-testid="button-logout"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all group"
            >
              <div className="w-8 h-8 rounded-lg bg-white/5 group-hover:bg-destructive/10 flex items-center justify-center transition-all">
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <span className="text-sm font-medium">Logout / ထွက်</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="fixed top-0 left-0 right-0 z-50 md:hidden bg-sidebar/80 backdrop-blur-xl border-b border-border/50 flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
          </div>
          <h1 className="text-sm font-bold text-foreground">Myanmar AI Studio</h1>
        </div>
        <button
          data-testid="button-logout-mobile"
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>ထွက်</span>
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 md:ml-60 pb-24 md:pb-0 pt-14 md:pt-0 min-h-screen">
        <div className="p-4 md:p-6 max-w-4xl">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <MobileNav />
    </div>
  );
}
