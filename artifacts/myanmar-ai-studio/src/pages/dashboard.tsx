import { useGetDashboardStats, useGetRecentActivity } from "@workspace/api-client-react";
import { getGetDashboardStatsQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Images, Video, Users, Zap, Wand2, Mic2, Heart, Scissors, Film, TrendingUp, ArrowRight } from "lucide-react";

const statConfig = [
  { key: "totalImages", label: "Images", labelMm: "ဓာတ်ပုံ", icon: Images, color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" },
  { key: "totalVideos", label: "Videos", labelMm: "ဗီဒီယို", icon: Video, color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20" },
  { key: "totalFavorites", label: "Favorites", labelMm: "အကြိုက်ဆုံး", icon: Heart, color: "text-rose-400", bg: "bg-rose-400/10", border: "border-rose-400/20" },
  { key: "todayGenerations", label: "Today", labelMm: "ယနေ့", icon: Zap, color: "text-green-400", bg: "bg-green-400/10", border: "border-green-400/20" },
] as const;

const quickActions = [
  { href: "/generate", icon: Wand2, label: "Generate", labelMm: "ဓာတ်ပုံ ဖန်တီး", from: "from-primary/15", to: "to-primary/5", hover: "hover:from-primary/20 hover:to-primary/10", border: "border-primary/25 hover:border-primary/40", iconBg: "bg-primary/20", iconColor: "text-primary", arrowColor: "text-primary" },
  { href: "/voice", icon: Mic2, label: "Voice TTS", labelMm: "မြန်မာ အသံ", from: "from-blue-500/10", to: "to-blue-500/5", hover: "hover:from-blue-500/15 hover:to-blue-500/8", border: "border-blue-500/20 hover:border-blue-500/35", iconBg: "bg-blue-500/15", iconColor: "text-blue-400", arrowColor: "text-blue-400" },
  { href: "/video", icon: Film, label: "Video", labelMm: "ဗီဒီယို ဖန်တီး", from: "from-violet-500/10", to: "to-violet-500/5", hover: "hover:from-violet-500/15 hover:to-violet-500/8", border: "border-violet-500/20 hover:border-violet-500/35", iconBg: "bg-violet-500/15", iconColor: "text-violet-400", arrowColor: "text-violet-400" },
  { href: "/tools", icon: Scissors, label: "Tools", labelMm: "ကိရိယာများ", from: "from-cyan-500/10", to: "to-cyan-500/5", hover: "hover:from-cyan-500/15 hover:to-cyan-500/8", border: "border-cyan-500/20 hover:border-cyan-500/35", iconBg: "bg-cyan-500/15", iconColor: "text-cyan-400", arrowColor: "text-cyan-400" },
] as const;

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() },
  });
  const { data: recent, isLoading: recentLoading } = useGetRecentActivity({
    query: { queryKey: getGetRecentActivityQueryKey() },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-foreground">Dashboard</h2>
          <p className="text-muted-foreground/60 text-xs font-myanmar">မူလစာမျက်နှာ</p>
        </div>
        {stats?.topCharacter && (
          <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5">
            <TrendingUp className="w-3 h-3 text-primary" strokeWidth={2} />
            <span className="text-xs text-primary font-medium">{stats.topCharacter}</span>
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statConfig.map((card) => {
          const Icon = card.icon;
          const value = stats?.[card.key] ?? 0;
          return (
            <div
              key={card.key}
              data-testid={`stat-${card.label.toLowerCase()}`}
              className={`relative bg-card border ${card.border} rounded-2xl p-4 overflow-hidden`}
            >
              <div className={`absolute top-0 right-0 w-20 h-20 ${card.bg} rounded-full blur-2xl -translate-y-6 translate-x-6 pointer-events-none`} />
              <div className={`w-8 h-8 ${card.bg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon className={`w-4 h-4 ${card.color}`} strokeWidth={1.5} />
              </div>
              <div className={`text-2xl font-bold ${card.color}`}>
                {statsLoading ? <div className="h-7 w-10 bg-muted/30 rounded-lg animate-pulse" /> : value}
              </div>
              <div className="text-xs text-muted-foreground font-medium mt-0.5">{card.label}</div>
            </div>
          );
        })}
      </div>

      {/* Quick actions - 2x2 grid */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions / အမြန် ဆက်သွယ်ရေး</h3>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href}>
                <div
                  data-testid={`button-quick-${action.label.toLowerCase().replace(" ", "-")}`}
                  className={`group relative bg-gradient-to-br ${action.from} ${action.to} ${action.hover} border ${action.border} rounded-2xl p-4 cursor-pointer transition-all`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-8 h-8 ${action.iconBg} rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-4 h-4 ${action.iconColor}`} strokeWidth={1.5} />
                    </div>
                    <ArrowRight className={`w-4 h-4 ${action.arrowColor}/40 group-hover:${action.arrowColor}/70 group-hover:translate-x-0.5 transition-all`} strokeWidth={1.5} />
                  </div>
                  <div className="text-sm font-semibold text-foreground">{action.label}</div>
                  <div className="text-[10px] text-muted-foreground/60 font-myanmar">{action.labelMm}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Content tip */}
      {stats && stats.totalImages > 0 && (
        <div className="bg-gradient-to-r from-primary/8 to-primary/4 border border-primary/15 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-primary/15 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
              <TrendingUp className="w-4 h-4 text-primary" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">TikTok Tip</p>
              <p className="text-[11px] text-muted-foreground/70 font-myanmar mt-0.5 leading-relaxed">
                {stats.totalImages < 5
                  ? "ဓာတ်ပုံ ၅ ပုံ ဦးစွာ ဖန်တီးပြီး favorite သိမ်းပါ — series content အတွက် ကောင်းသည်။"
                  : stats.totalFavorites === 0
                  ? "Gallery ထဲမှ အကောင်းဆုံး ဓာတ်ပုံများကို favorite (★) နှိပ်ပြီး သိမ်းထားပါ။"
                  : "Video ဖန်တီးဖို့ favorite ဓာတ်ပုံများကို Video page မှာ သုံးပါ — engagement မြင့်မယ်။"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Recent gallery */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent</h3>
          <Link href="/gallery">
            <span className="text-xs text-primary/70 hover:text-primary transition-colors cursor-pointer">View all →</span>
          </Link>
        </div>

        {recentLoading ? (
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square bg-card border border-border rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recent?.items && recent.items.length > 0 ? (
          <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
            {recent.items.map((item) => (
              <div
                key={item.id}
                data-testid={`gallery-item-${item.id}`}
                className="relative aspect-square rounded-xl overflow-hidden bg-card border border-border/60 group cursor-pointer"
              >
                {item.type === "video" ? (
                  <video src={item.url} className="w-full h-full object-cover" muted />
                ) : (
                  <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" loading="lazy" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                  <p className="text-white text-[9px] line-clamp-2 leading-tight">{item.prompt}</p>
                </div>
                {item.type === "video" && (
                  <div className="absolute top-1.5 right-1.5 bg-blue-500/80 backdrop-blur-sm text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md">
                    VID
                  </div>
                )}
                {item.characterName && (
                  <div className="absolute top-1.5 left-1.5 bg-primary/80 backdrop-blur-sm text-primary-foreground text-[8px] font-medium px-1.5 py-0.5 rounded-md">
                    {item.characterName}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-card/50 border border-border/40 rounded-2xl">
            <div className="w-12 h-12 bg-muted/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Images className="w-6 h-6 text-muted-foreground/40" strokeWidth={1} />
            </div>
            <p className="text-sm text-muted-foreground">No generations yet</p>
            <p className="text-xs text-muted-foreground/50 font-myanmar mt-0.5">မရှိသေးပါ</p>
            <Link href="/generate">
              <button
                data-testid="button-start-generating"
                className="mt-4 bg-primary/15 hover:bg-primary/25 text-primary border border-primary/25 px-4 py-2 rounded-xl text-xs font-medium transition-all"
              >
                Start Generating
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
