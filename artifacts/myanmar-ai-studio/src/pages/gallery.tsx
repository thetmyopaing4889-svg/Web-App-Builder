import { useState } from "react";
import { useListGallery, useDeleteGalleryItem, useListCharacters } from "@workspace/api-client-react";
import { getListGalleryQueryKey, getListCharactersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Download, Trash2, Images } from "lucide-react";

type FilterType = "all" | "image" | "video";

async function downloadFile(url: string, filename: string) {
  // Route through server proxy to bypass browser CORS on external URLs
  const proxyUrl = `/api/proxy/download?url=${encodeURIComponent(url)}`;
  const resp = await fetch(proxyUrl);
  if (!resp.ok) throw new Error(`Server error: ${resp.status}`);
  const blob = await resp.blob();
  const ext = blob.type.includes("video") ? "mp4" : "jpg";
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = `${filename}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}

export default function GalleryPage() {
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [filterCharacterId, setFilterCharacterId] = useState<number | undefined>();
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const params = {
    type: filterType,
    ...(filterCharacterId ? { characterId: filterCharacterId } : {}),
    limit: 50,
  };

  const { data, isLoading } = useListGallery(params, {
    query: { queryKey: getListGalleryQueryKey(params) },
  });
  const { data: characters } = useListCharacters({ query: { queryKey: getListCharactersQueryKey() } });
  const deleteItem = useDeleteGalleryItem();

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

  const handleDownload = async (id: number, url: string) => {
    setDownloadingId(id);
    try {
      await downloadFile(url, `myanmar-ai-studio-${id}`);
    } catch {
      toast({ title: "Download failed / ဒေါင်းလုဒ် မအောင်မြင်ပါ", variant: "destructive" });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center flex-shrink-0">
          <Images className="w-4.5 h-4.5 text-purple-400" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground leading-tight">Gallery</h2>
          <p className="text-muted-foreground/60 text-[11px] font-myanmar">ပြခန်း — {data?.total ?? 0} ခု</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex gap-1 bg-card/70 border border-border/60 rounded-xl p-1">
          {(["all", "image", "video"] as FilterType[]).map((t) => (
            <button
              key={t}
              data-testid={`filter-${t}`}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterType === t
                  ? "bg-primary/20 text-primary border border-primary/25"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "all" ? "All / အားလုံး" : t === "image" ? "Images / ဓာတ်ပုံ" : "Videos / ဗီဒီယို"}
            </button>
          ))}
        </div>
        {characters?.characters && characters.characters.length > 0 && (
          <div className="relative">
            <select
              data-testid="filter-character"
              value={filterCharacterId ?? ""}
              onChange={(e) => setFilterCharacterId(e.target.value ? Number(e.target.value) : undefined)}
              className="appearance-none bg-card/70 border border-border/60 rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary/40 pr-7"
            >
              <option value="">All Characters</option>
              {characters.characters.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square bg-card border border-border/40 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : data?.items && data.items.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
          {data.items.map((item) => (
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

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 left-0 right-0 p-2.5 space-y-2">
                  <p className="text-white text-[9px] line-clamp-2 leading-tight">{item.prompt}</p>
                  <div className="flex gap-1.5">
                    <button
                      data-testid={`button-download-${item.id}`}
                      disabled={downloadingId === item.id}
                      onClick={(e) => { e.stopPropagation(); handleDownload(item.id, item.url); }}
                      className="flex-1 flex items-center justify-center gap-1 bg-white/20 hover:bg-white/35 text-white text-[10px] font-medium py-1.5 rounded-lg transition-all disabled:opacity-60"
                    >
                      <Download className="w-3 h-3" />
                      {downloadingId === item.id ? "..." : "Save"}
                    </button>
                    <button
                      data-testid={`button-delete-${item.id}`}
                      onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                      className="flex items-center justify-center bg-red-500/60 hover:bg-red-500/80 text-white px-2.5 py-1.5 rounded-lg transition-all"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Badges */}
              {item.characterName && (
                <div className="absolute top-1.5 left-1.5 bg-primary/80 backdrop-blur-sm text-primary-foreground text-[8px] font-semibold px-1.5 py-0.5 rounded-md">
                  {item.characterName}
                </div>
              )}
              <div className="absolute top-1.5 right-1.5 bg-black/60 backdrop-blur-sm text-white/80 text-[8px] px-1.5 py-0.5 rounded-md">
                {item.provider}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-card/40 border border-border/40 rounded-2xl">
          <div className="w-12 h-12 bg-muted/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Images className="w-6 h-6 text-muted-foreground/30" strokeWidth={1} />
          </div>
          <p className="text-sm text-muted-foreground">No items yet / မရှိသေးပါ</p>
          <p className="text-xs text-muted-foreground/50 font-myanmar mt-1">ဓာတ်ပုံ သို့မဟုတ် ဗီဒီယို ဖန်တီးပါ</p>
        </div>
      )}
    </div>
  );
}
