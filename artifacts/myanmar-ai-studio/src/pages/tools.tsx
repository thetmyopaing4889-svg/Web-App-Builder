import { useState } from "react";
import { useRemoveBackground } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useListGallery, getListGalleryQueryKey } from "@workspace/api-client-react";
import { Scissors, Download, Sparkles, Image } from "lucide-react";

function downloadDataUrl(dataUrl: string, filename = "no-bg.png") {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export default function ToolsPage() {
  const [selectedImageUrl, setSelectedImageUrl] = useState("");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const removeBg = useRemoveBackground();
  const { toast } = useToast();

  const { data: gallery } = useListGallery({ type: "image", limit: 30 }, {
    query: { queryKey: getListGalleryQueryKey({ type: "image", limit: 30 }) },
  });

  const handleRemoveBg = async () => {
    if (!selectedImageUrl) {
      toast({ title: "ဓာတ်ပုံ ရွေးပါ", variant: "destructive" });
      return;
    }
    try {
      setResultUrl(null);
      const res = await removeBg.mutateAsync({ data: { imageUrl: selectedImageUrl } });
      setResultUrl(res.imageUrl);
      toast({ title: "Background ဖြုတ်ပြီး!" });
    } catch {
      toast({ title: "Background removal failed", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center flex-shrink-0">
          <Scissors className="w-4.5 h-4.5 text-cyan-400" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground leading-tight">Tools / ကိရိယာများ</h2>
          <p className="text-muted-foreground/60 text-[11px] font-myanmar">Background ဖြုတ် · Upscale · Compose</p>
        </div>
      </div>

      {/* Background Removal Section */}
      <div className="bg-card/60 border border-border/50 rounded-2xl p-4 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Scissors className="w-3.5 h-3.5 text-cyan-400" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Background Removal</h3>
            <p className="text-[10px] text-muted-foreground/60 font-myanmar">Character ကို transparent PNG အဖြစ် ဖြုတ်ပေးတယ်</p>
          </div>
          <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded border text-cyan-400 border-cyan-400/30 bg-cyan-400/10">FREE · RMBG-2.0</span>
        </div>

        {/* Image selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gallery မှ ဓာတ်ပုံ ရွေးပါ</label>
          {gallery?.items && gallery.items.length > 0 ? (
            <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
              {gallery.items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => { setSelectedImageUrl(item.url); setResultUrl(null); }}
                  className={`aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                    selectedImageUrl === item.url
                      ? "border-cyan-400 shadow-sm shadow-cyan-400/20"
                      : "border-transparent hover:border-cyan-400/30"
                  }`}
                >
                  <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-background/50 border border-border/40 rounded-xl p-4 text-center">
              <Image className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" strokeWidth={1} />
              <p className="text-xs text-muted-foreground">Generate page မှာ ဓာတ်ပုံ ဖြုတ်ဖန်တီးပါ</p>
            </div>
          )}
        </div>

        {selectedImageUrl && (
          <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-3 py-2">
            <img src={selectedImageUrl} alt="Selected" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
            <span className="text-xs text-cyan-400 font-medium">ရွေးချယ်ပြီး — Remove background ဖိနှိပ်ပါ</span>
          </div>
        )}

        <div className="bg-cyan-500/8 border border-cyan-500/20 rounded-xl p-3">
          <p className="text-[10px] text-cyan-400/80 leading-relaxed">HuggingFace RMBG-2.0 — AI ကို သုံးပြီး character background ကို ဖြုတ်ပေးတယ်။ Transparent PNG ရမယ်။ ~30-60 sec စောင့်ပါ။</p>
        </div>

        <button
          onClick={handleRemoveBg}
          disabled={removeBg.isPending || !selectedImageUrl}
          className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-semibold py-3 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {removeBg.isPending ? (
            <>
              <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              Background ဖြုတ်နေသည်... (~30-60 sec)
            </>
          ) : (
            <>
              <Scissors className="w-4 h-4" strokeWidth={2} />
              Remove Background / Background ဖြုတ်
            </>
          )}
        </button>

        {/* Result */}
        {resultUrl && (
          <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
            <div className="p-2 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAALEgAACxIB0t1+/AAAABZ0RVh0Q3JlYXRpb24gVGltZQAxMC8yOS8xMiKqq3kAAAAcdEVYdFNvZnR3YXJlAEFkb2JlIEZpcmV3b3JrcyBDUzVxteM2AAABHklEQVQ4jY2TsQ3CMBBFbw8AkkWyQJgAKiZggpQp2MAMJBM4G2SCTMAG2YCCCRiBARiBERiBEUBCgWRBFkAC/5cvJFGIlJOs0/3T3fM5lgAAAABJRU5ErkJggg==')] rounded-xl">
              <img
                src={resultUrl}
                alt="Background removed"
                className="w-full max-h-64 object-contain mx-auto"
              />
            </div>
            <div className="p-3 border-t border-border/40 flex gap-2">
              <button
                onClick={() => downloadDataUrl(resultUrl, "character-no-bg.png")}
                className="flex-1 flex items-center justify-center gap-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/25 py-2.5 rounded-xl text-sm font-medium transition-all"
              >
                <Download className="w-4 h-4" strokeWidth={1.5} />
                Download PNG / ဒေါင်းလုဒ်
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Coming soon */}
      <div className="bg-card/40 border border-border/40 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-muted-foreground/40" strokeWidth={1.5} />
          <span className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider">Coming Soon</span>
        </div>
        {[
          { label: "Image Upscaling 4K", desc: "Real-ESRGAN · HuggingFace free", color: "amber" },
          { label: "Scene Composer", desc: "Character ၂ ကောင် ပေါင်းထည့်", color: "violet" },
        ].map((f) => (
          <div key={f.label} className="flex items-center gap-3 opacity-50">
            <div className="w-7 h-7 rounded-lg bg-muted/20 border border-border/40 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-3 h-3 text-muted-foreground/40" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xs font-medium text-foreground">{f.label}</p>
              <p className="text-[10px] text-muted-foreground/50">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
