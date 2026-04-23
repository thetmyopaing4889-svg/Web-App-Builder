import { useGetDashboardStats, useGetRecentActivity } from "@workspace/api-client-react";
import { getGetDashboardStatsQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Images, Video, Users, Zap, Wand2, Mic2, TrendingUp, ArrowRight } from "lucide-react";

const statConfig = [
  { key: "totalImages", label: "Images", labelMm: "ဓာတ်ပုံ", icon: Images, color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" },
  { key: "totalVideos", label: "Videos", labelMm: "ဗီဒီယို", icon: Video, color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20" },
  { key: "totalCharacters", label: "Characters", labelMm: "ဇာတ်ကောင်", icon: Users, color: "text-purple-400", bg: "bg-purple-400/10", border: "border-purple-400/20" },
  { key: "todayGenerations", label: "Today", labelMm: "ယနေ့", icon: Zap, color: "text-green-400", bg: "bg-green-400/10", border: "border-green-400/20" },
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

      {/* Quick actions */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/generate">
            <div
              data-testid="button-quick-generate"
              className="group relative bg-gradient-to-br from-primary/15 to-primary/5 hover:from-primary/20 hover:to-primary/10 border border-primary/25 hover:border-primary/40 rounded-2xl p-4 cursor-pointer transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
                  <Wand2 className="w-4 h-4 text-primary" strokeWidth={1.5} />
                </div>
                <ArrowRight className="w-4 h-4 text-primary/40 group-hover:text-primary/70 group-hover:translate-x-0.5 transition-all" strokeWidth={1.5} />
              </div>
              <div className="text-sm font-semibold text-foreground">Generate</div>
              <div className="text-[10px] text-muted-foreground/60 font-myanmar">ဓာတ်ပုံ ဖန်တီး</div>
            </div>
          </Link>
          <Link href="/voice">
            <div
              data-testid="button-quick-voice"
              className="group relative bg-gradient-to-br from-blue-500/10 to-blue-500/5 hover:from-blue-500/15 hover:to-blue-500/8 border border-blue-500/20 hover:border-blue-500/35 rounded-2xl p-4 cursor-pointer transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 bg-blue-500/15 rounded-lg flex items-center justify-center">
                  <Mic2 className="w-4 h-4 text-blue-400" strokeWidth={1.5} />
                </div>
                <ArrowRight className="w-4 h-4 text-blue-400/40 group-hover:text-blue-400/70 group-hover:translate-x-0.5 transition-all" strokeWidth={1.5} />
              </div>
              <div className="text-sm font-semibold text-foreground">Voice TTS</div>
              <div className="text-[10px] text-muted-foreground/60 font-myanmar">မြန်မာ အသံ</div>
            </div>
          </Link>
        </div>
      </div>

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
