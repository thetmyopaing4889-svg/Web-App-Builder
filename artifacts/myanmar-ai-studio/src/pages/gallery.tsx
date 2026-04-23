import { useState } from "react";
import { useListGallery, useDeleteGalleryItem, useListCharacters } from "@workspace/api-client-react";
import { getListGalleryQueryKey, getListCharactersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type FilterType = "all" | "image" | "video";

export default function GalleryPage() {
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [filterCharacterId, setFilterCharacterId] = useState<number | undefined>();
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

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">Gallery</h2>
        <p className="text-muted-foreground text-sm font-myanmar">ပြခန်း — {data?.total ?? 0} items</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex gap-1 bg-card border border-border rounded-lg p-1">
          {(["all", "image", "video"] as FilterType[]).map((t) => (
            <button
              key={t}
              data-testid={`filter-${t}`}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1 rounded text-sm transition-all ${
                filterType === t ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "all" ? "All / အားလုံး" : t === "image" ? "Images / ဓာတ်ပုံ" : "Videos / ဗီဒီယို"}
            </button>
          ))}
        </div>
        {characters?.characters && characters.characters.length > 0 && (
          <select
            data-testid="filter-character"
            value={filterCharacterId ?? ""}
            onChange={(e) => setFilterCharacterId(e.target.value ? Number(e.target.value) : undefined)}
            className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm text-foreground"
          >
            <option value="">All Characters / ဇာတ်ကောင်အားလုံး</option>
            {characters.characters.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square bg-card border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : data?.items && data.items.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {data.items.map((item) => (
            <div
              key={item.id}
              data-testid={`gallery-item-${item.id}`}
              className="relative aspect-square rounded-xl overflow-hidden bg-card border border-border group"
            >
              {item.type === "video" ? (
                <video src={item.url} className="w-full h-full object-cover" muted loop />
              ) : (
                <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" loading="lazy" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <p className="text-white text-[10px] line-clamp-2 mb-1">{item.prompt}</p>
                  <div className="flex gap-1">
                    <a
                      href={item.url}
                      download
                      data-testid={`button-download-${item.id}`}
                      className="flex-1 text-center bg-white/20 hover:bg-white/30 text-white text-[10px] py-1 rounded transition-all"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Download
                    </a>
                    <button
                      data-testid={`button-delete-${item.id}`}
                      onClick={() => handleDelete(item.id)}
                      className="bg-red-500/60 hover:bg-red-500/80 text-white text-[10px] px-2 py-1 rounded transition-all"
                    >
                      Del
                    </button>
                  </div>
                </div>
              </div>
              {item.characterName && (
                <div className="absolute top-1 left-1 bg-primary/80 text-primary-foreground text-[10px] px-1.5 py-0.5 rounded">
                  {item.characterName}
                </div>
              )}
              <div className="absolute top-1 right-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
                {item.provider}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-sm">No items / မရှိသေးပါ</p>
          <p className="text-xs font-myanmar mt-1">ဓာတ်ပုံ သို့မဟုတ် ဗီဒီယို ဖန်တီးပါ</p>
        </div>
      )}
    </div>
  );
}
