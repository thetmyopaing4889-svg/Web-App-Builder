import { useGetDashboardStats, useGetRecentActivity } from "@workspace/api-client-react";
import { getGetDashboardStatsQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() },
  });
  const { data: recent, isLoading: recentLoading } = useGetRecentActivity({
    query: { queryKey: getGetRecentActivityQueryKey() },
  });

  const statCards = [
    { label: "Images", labelMm: "ဓာတ်ပုံ", value: stats?.totalImages ?? 0, color: "text-amber-400" },
    { label: "Videos", labelMm: "ဗီဒီယို", value: stats?.totalVideos ?? 0, color: "text-blue-400" },
    { label: "Characters", labelMm: "ဇာတ်ကောင်", value: stats?.totalCharacters ?? 0, color: "text-purple-400" },
    { label: "Today", labelMm: "ယနေ့", value: stats?.todayGenerations ?? 0, color: "text-green-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Dashboard</h2>
        <p className="text-muted-foreground text-sm font-myanmar">မူလစာမျက်နှာ</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCards.map((card) => (
          <div key={card.label} data-testid={`stat-${card.label.toLowerCase()}`} className="bg-card border border-border rounded-xl p-4">
            <div className={`text-2xl font-bold ${card.color}`}>
              {statsLoading ? <div className="h-8 w-12 bg-muted/30 rounded animate-pulse" /> : card.value}
            </div>
            <div className="text-sm text-muted-foreground">{card.label}</div>
            <div className="text-xs text-muted-foreground/60 font-myanmar">{card.labelMm}</div>
          </div>
        ))}
      </div>

      {stats?.topCharacter && (
        <div className="bg-card border border-primary/20 rounded-xl p-4">
          <div className="text-xs text-muted-foreground mb-1">Top Character / အကောင်းဆုံးဇာတ်ကောင်</div>
          <div className="text-primary font-semibold">{stats.topCharacter}</div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Link href="/generate">
          <div data-testid="button-quick-generate" className="bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-xl p-4 cursor-pointer transition-all">
            <div className="text-primary font-semibold text-sm">Generate Image</div>
            <div className="text-primary/70 text-xs font-myanmar">ဓာတ်ပုံဖန်တီး</div>
          </div>
        </Link>
        <Link href="/voice">
          <div data-testid="button-quick-voice" className="bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-xl p-4 cursor-pointer transition-all">
            <div className="text-blue-400 font-semibold text-sm">Voice / TTS</div>
            <div className="text-blue-400/70 text-xs font-myanmar">မြန်မာ အသံ</div>
          </div>
        </Link>
      </div>

      <div>
        <h3 className="text-base font-semibold text-foreground mb-3">
          Recent Generations / မကြာမီ ဖန်တီးမှုများ
        </h3>
        {recentLoading ? (
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-square bg-muted/30 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : recent?.items && recent.items.length > 0 ? (
          <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
            {recent.items.map((item) => (
              <div
                key={item.id}
                data-testid={`gallery-item-${item.id}`}
                className="relative aspect-square rounded-lg overflow-hidden bg-card border border-border group cursor-pointer"
              >
                {item.type === "video" ? (
                  <video src={item.url} className="w-full h-full object-cover" muted />
                ) : (
                  <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" loading="lazy" />
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                  <p className="text-white text-xs line-clamp-2">{item.prompt}</p>
                </div>
                {item.characterName && (
                  <div className="absolute top-1 left-1 bg-primary/80 text-primary-foreground text-[10px] px-1.5 py-0.5 rounded">
                    {item.characterName}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-sm">No generations yet</p>
            <p className="text-xs font-myanmar mt-1">မရှိသေးပါ</p>
            <Link href="/generate">
              <button data-testid="button-start-generating" className="mt-4 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 px-4 py-2 rounded-lg text-sm transition-all">
                Start Generating / စတင်ဖန်တီးပါ
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
