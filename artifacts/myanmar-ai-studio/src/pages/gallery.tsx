import { useState } from "react";
import { useListGallery, useDeleteGalleryItem, useListCharacters, useToggleFavorite, useGenerateCaption } from "@workspace/api-client-react";
import { getListGalleryQueryKey, getListCharactersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Download, Trash2, Images, Star, Sparkles, Copy, Check, X } from "lucide-react";

type FilterType = "all" | "image" | "video" | "favorites";

function downloadFile(url: string) {
  const proxyUrl = `/api/proxy/download?url=${encodeURIComponent(url)}`;
  window.open(proxyUrl, "_blank");
}

function CaptionModal({ item, onClose }: {
  item: { id: number; url: string; prompt: string; caption?: string | null; hashtags?: string | null };
  onClose: () => void;
}) {
  const [caption, setCaption] = useState(item.caption ?? "");
  const [hashtags, setHashtags] = useState(item.hashtags ?? "");
  const [copied, setCopied] = useState(false);
  const generateCaption = useGenerateCaption();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleGenerate = async () => {
    try {
      const res = await generateCaption.mutateAsync({
        data: { imageUrl: item.url, galleryItemId: item.id, imagePrompt: item.prompt },
      });
      setCaption(res.caption);
      setHashtags(res.hashtags);
      queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
    } catch {
      toast({ title: "Caption ထုတ်မရဘူး", variant: "destructive" });
    }
  };

  const handleCopy = () => {
    const text = `${caption}\n\n${hashtags}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-card border border-border/60 rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-border/40">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" strokeWidth={1.5} />
            <span className="text-sm font-semibold">AI Caption / ကြော်ငြာစာ</span>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <img src={item.url} alt="" className="w-full h-32 object-cover rounded-xl" />

          {caption ? (
            <div className="space-y-2">
              <div className="bg-background/60 border border-border/40 rounded-xl p-3">
                <p className="text-sm text-foreground leading-relaxed font-myanmar">{caption}</p>
              </div>
              <div className="bg-primary/8 border border-primary/20 rounded-xl p-3">
                <p className="text-xs text-primary/80 leading-relaxed">{hashtags}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex-1 flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 py-2.5 rounded-xl text-sm font-medium transition-all"
                >
                  {copied ? <Check className="w-4 h-4" strokeWidth={2} /> : <Copy className="w-4 h-4" strokeWidth={1.5} />}
                  {copied ? "Copied!" : "Copy / ကူးပါ"}
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={generateCaption.isPending}
                  className="flex items-center justify-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 px-4 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Regenerate
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 space-y-3">
              <p className="text-sm text-muted-foreground font-myanmar">Gemini AI ကို သုံးပြီး မြန်မာဘာသာ TikTok caption ထုတ်ပေးတယ်</p>
              <button
                onClick={handleGenerate}
                disabled={generateCaption.isPending}
                className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold py-3 rounded-xl transition-all disabled:opacity-50"
              >
                {generateCaption.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" strokeWidth={2} />
                    Caption ထုတ် / Generate Caption
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function GalleryPage() {
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [filterCharacterId, setFilterCharacterId] = useState<number | undefined>();
  const [captionItem, setCaptionItem] = useState<{ id: number; url: string; prompt: string; caption?: string | null; hashtags?: string | null } | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const apiType = filterType === "favorites" ? "all" : filterType;
  const params = {
    type: apiType as "all" | "image" | "video",
    ...(filterCharacterId ? { characterId: filterCharacterId } : {}),
    limit: 50,
  };

  const { data, isLoading } = useListGallery(params, {
    query: { queryKey: getListGalleryQueryKey(params) },
  });
  const { data: characters } = useListCharacters({ query: { queryKey: getListCharactersQueryKey() } });
  const deleteItem = useDeleteGalleryItem();
  const toggleFavorite = useToggleFavorite();

  const displayItems = filterType === "favorites"
    ? (data?.items ?? []).filter((i) => i.isFavorite)
    : (data?.items ?? []);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this item? / ဖျက်မလား?")) return;
    try {
      await deleteItem.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
      toast({ title: "Deleted / ဖျက်ပြီး" });
    } catch {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  const handleToggleFavorite = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await toggleFavorite.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
    } catch {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  const favCount = (data?.items ?? []).filter((i) => i.isFavorite).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center flex-shrink-0">
          <Images className="w-4.5 h-4.5 text-purple-400" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground leading-tight">Gallery</h2>
          <p className="text-muted-foreground/60 text-[11px] font-myanmar">ပြခန်း — {data?.total ?? 0} ခု · ကြိုက်တာ {favCount} ခု</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex gap-1 bg-card/70 border border-border/60 rounded-xl p-1">
          {(["all", "image", "video", "favorites"] as FilterType[]).map((t) => (
            <button
              key={t}
              data-testid={`filter-${t}`}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                filterType === t
                  ? t === "favorites"
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/25"
                    : "bg-primary/20 text-primary border border-primary/25"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "favorites" && <Star className="w-3 h-3" strokeWidth={filterType === "favorites" ? 2 : 1.5} />}
              {t === "all" ? "All / အားလုံး" : t === "image" ? "Images / ဓာတ်ပုံ" : t === "video" ? "Videos / ဗီဒီယို" : `Favorites${favCount > 0 ? ` (${favCount})` : ""}`}
            </button>
          ))}
        </div>
        {characters?.characters && characters.characters.length > 0 && (
          <select
            data-testid="filter-character"
            value={filterCharacterId ?? ""}
            onChange={(e) => setFilterCharacterId(e.target.value ? Number(e.target.value) : undefined)}
            className="appearance-none bg-card/70 border border-border/60 rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary/40"
          >
            <option value="">All Characters</option>
            {characters.characters.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square bg-card border border-border/40 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : displayItems.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
          {displayItems.map((item) => (
            <div
              key={item.id}
              data-testid={`gallery-item-${item.id}`}
              className="relative aspect-square rounded-2xl overflow-hidden bg-card border border-border/40 group"
            >
              {item.type === "video" ? (
                <video src={item.url} className="w-full h-full object-cover" muted loop />
              ) : (
                <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" loading="lazy" />
              )}

              {/* Favorite star — always visible */}
              <button
                data-testid={`button-favorite-${item.id}`}
                onClick={(e) => handleToggleFavorite(item.id, e)}
                className={`absolute top-1.5 left-1.5 w-6 h-6 rounded-lg flex items-center justify-center transition-all z-10 ${
                  item.isFavorite
                    ? "bg-amber-400/90 text-black"
                    : "bg-black/50 text-white/50 opacity-0 group-hover:opacity-100"
                }`}
              >
                <Star className="w-3 h-3" strokeWidth={item.isFavorite ? 2 : 1.5} fill={item.isFavorite ? "currentColor" : "none"} />
              </button>

              {/* Provider badge */}
              <div className="absolute top-1.5 right-1.5 bg-black/60 backdrop-blur-sm text-white/80 text-[8px] px-1.5 py-0.5 rounded-md">
                {item.provider}
              </div>

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 left-0 right-0 p-2 space-y-1.5">
                  <p className="text-white text-[9px] line-clamp-2 leading-tight">{item.prompt}</p>
                  {item.caption && (
                    <p className="text-white/60 text-[8px] line-clamp-1 font-myanmar">{item.caption}</p>
                  )}
                  <div className="flex gap-1">
                    <button
                      data-testid={`button-caption-${item.id}`}
                      onClick={(e) => { e.stopPropagation(); setCaptionItem(item); }}
                      className="flex items-center justify-center gap-1 bg-amber-500/70 hover:bg-amber-500/90 text-black text-[9px] font-medium px-2 py-1.5 rounded-lg transition-all"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      Caption
                    </button>
                    <button
                      data-testid={`button-download-${item.id}`}
                      onClick={(e) => { e.stopPropagation(); downloadFile(item.url); }}
                      className="flex-1 flex items-center justify-center gap-1 bg-white/20 hover:bg-white/35 text-white text-[9px] font-medium py-1.5 rounded-lg transition-all"
                    >
                      <Download className="w-2.5 h-2.5" />
                      Save
                    </button>
                    <button
                      data-testid={`button-delete-${item.id}`}
                      onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                      className="flex items-center justify-center bg-red-500/60 hover:bg-red-500/80 text-white px-2 py-1.5 rounded-lg transition-all"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Character name badge */}
              {item.characterName && (
                <div className="absolute bottom-1.5 right-1.5 bg-primary/80 backdrop-blur-sm text-primary-foreground text-[8px] font-semibold px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-0">
                  {item.characterName}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-card/40 border border-border/40 rounded-2xl">
          <div className="w-12 h-12 bg-muted/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            {filterType === "favorites"
              ? <Star className="w-6 h-6 text-muted-foreground/30" strokeWidth={1} />
              : <Images className="w-6 h-6 text-muted-foreground/30" strokeWidth={1} />
            }
          </div>
          <p className="text-sm text-muted-foreground">
            {filterType === "favorites" ? "Favorites မရှိသေးပါ — Star နှိပ်ပြီး save ပါ" : "No items yet / မရှိသေးပါ"}
          </p>
          <p className="text-xs text-muted-foreground/50 font-myanmar mt-1">
            {filterType === "favorites" ? "Gallery item ကို hover ပြီး ★ နှိပ်ပါ" : "ဓာတ်ပုံ သို့မဟုတ် ဗီဒီယို ဖန်တီးပါ"}
          </p>
        </div>
      )}

      {/* Caption Modal */}
      {captionItem && (
        <CaptionModal item={captionItem} onClose={() => setCaptionItem(null)} />
      )}
    </div>
  );
}
