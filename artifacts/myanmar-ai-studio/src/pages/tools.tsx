import { useState } from "react";
import { useRemoveBackground, useUpscaleImage } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useListGallery, getListGalleryQueryKey } from "@workspace/api-client-react";
import { Scissors, Download, Sparkles, Image, ArrowUp } from "lucide-react";

function downloadDataUrl(dataUrl: string, filename = "result.png") {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

function downloadFromUrl(url: string, filename = "result.png") {
  const proxyUrl = `/api/proxy/download?url=${encodeURIComponent(url)}`;
  const a = document.createElement("a");
  a.href = proxyUrl;
  a.download = filename;
  a.click();
}

function GalleryPicker({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const { data: gallery } = useListGallery({ type: "image", limit: 40 }, {
    query: { queryKey: getListGalleryQueryKey({ type: "image", limit: 40 }) },
  });

  if (!gallery?.items?.length) {
    return (
      <div className="bg-background/50 border border-border/40 rounded-xl p-4 text-center">
        <Image className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" strokeWidth={1} />
        <p className="text-xs text-muted-foreground">Generate page မှာ ဓာတ်ပုံ ဖန်တီးပါ</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2 max-h-52 overflow-y-auto pr-1">
      {gallery.items.map((item) => (
        <div
          key={item.id}
          onClick={() => onChange(item.url)}
          className={`aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
            value === item.url
              ? "border-primary shadow-sm shadow-primary/20 scale-[1.03]"
              : "border-transparent hover:border-primary/30"
          }`}
        >
          <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" loading="lazy" />
        </div>
      ))}
    </div>
  );
}

export default function ToolsPage() {
  const [bgImageUrl, setBgImageUrl] = useState("");
  const [bgResultUrl, setBgResultUrl] = useState<string | null>(null);
  const [upscaleImageUrl, setUpscaleImageUrl] = useState("");
  const [upscaleResultUrl, setUpscaleResultUrl] = useState<string | null>(null);

  const removeBg = useRemoveBackground();
  const upscaleImage = useUpscaleImage();
  const { toast } = useToast();

  const handleRemoveBg = async () => {
    if (!bgImageUrl) {
      toast({ title: "ဓာတ်ပုံ ရွေးပါ", variant: "destructive" });
      return;
    }
    try {
      setBgResultUrl(null);
      const res = await removeBg.mutateAsync({ data: { imageUrl: bgImageUrl } });
      setBgResultUrl(res.imageUrl);
      toast({ title: "Background ဖြုတ်ပြီး!" });
    } catch {
      toast({ title: "Background removal မအောင်မြင်ပါ", variant: "destructive" });
    }
  };

  const handleUpscale = async () => {
    if (!upscaleImageUrl) {
      toast({ title: "ဓာတ်ပုံ ရွေးပါ", variant: "destructive" });
      return;
    }
    try {
      setUpscaleResultUrl(null);
      const res = await upscaleImage.mutateAsync({ data: { imageUrl: upscaleImageUrl } });
      setUpscaleResultUrl(res.imageUrl);
      toast({ title: "Image Upscaled 4x!" });
    } catch {
      toast({ title: "Upscaling မအောင်မြင်ပါ", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4.5 h-4.5 text-cyan-400" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground leading-tight">Tools / ကိရိယာများ</h2>
          <p className="text-muted-foreground/60 text-[11px] font-myanmar">Background ဖြုတ် · 4K Upscale</p>
        </div>
      </div>

      {/* ── Background Removal ────────────────────────────────── */}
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

        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gallery မှ ဓာတ်ပုံ ရွေးပါ</label>
          <GalleryPicker value={bgImageUrl} onChange={(url) => { setBgImageUrl(url); setBgResultUrl(null); }} />
        </div>

        {bgImageUrl && (
          <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl px-3 py-2">
            <img src={bgImageUrl} alt="Selected" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
            <span className="text-xs text-cyan-400 font-medium">ရွေးချယ်ပြီး — Remove background ဖိနှိပ်ပါ</span>
          </div>
        )}

        <div className="bg-cyan-500/8 border border-cyan-500/20 rounded-xl p-3">
          <p className="text-[10px] text-cyan-400/80 leading-relaxed">HuggingFace RMBG-2.0 · Transparent PNG ရမယ် · ~30-60 sec စောင့်ပါ</p>
        </div>

        <button
          onClick={handleRemoveBg}
          disabled={removeBg.isPending || !bgImageUrl}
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

        {bgResultUrl && (
          <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
            <div className="p-2 rounded-xl"
              style={{ background: "repeating-conic-gradient(#3a3a3a 0% 25%, #2a2a2a 0% 50%) 0 0 / 16px 16px" }}>
              <img
                src={bgResultUrl}
                alt="Background removed"
                className="w-full max-h-64 object-contain mx-auto"
              />
            </div>
            <div className="p-3 border-t border-border/40 flex gap-2">
              <button
                onClick={() => {
                  if (bgResultUrl.startsWith("data:")) {
                    downloadDataUrl(bgResultUrl, "character-no-bg.png");
                  } else {
                    downloadFromUrl(bgResultUrl, "character-no-bg.png");
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/25 py-2.5 rounded-xl text-sm font-medium transition-all"
              >
                <Download className="w-4 h-4" strokeWidth={1.5} />
                Download PNG / ဒေါင်းလုဒ်
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── 4K Upscaling ────────────────────────────────────── */}
      <div className="bg-card/60 border border-border/50 rounded-2xl p-4 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <ArrowUp className="w-3.5 h-3.5 text-amber-400" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Image Upscaling 4x</h3>
            <p className="text-[10px] text-muted-foreground/60 font-myanmar">ဓာတ်ပုံ ထက်ဆပြေး ကြည်လင်ပြတ်သားစေ — TikTok 4K ready</p>
          </div>
          <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded border text-amber-400 border-amber-400/30 bg-amber-400/10">FREE · Real-ESRGAN</span>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gallery မှ ဓာတ်ပုံ ရွေးပါ</label>
          <GalleryPicker value={upscaleImageUrl} onChange={(url) => { setUpscaleImageUrl(url); setUpscaleResultUrl(null); }} />
        </div>

        {upscaleImageUrl && (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
            <img src={upscaleImageUrl} alt="Selected" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
            <span className="text-xs text-amber-400 font-medium">ရွေးချယ်ပြီး — Upscale 4x ဖိနှိပ်ပါ</span>
          </div>
        )}

        <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-3">
          <p className="text-[10px] text-amber-400/80 leading-relaxed">HuggingFace Real-ESRGAN · AI ကို သုံးပြီး ဓာတ်ပုံ 4x ကြည်လင်ပစ်တယ် · ~1-2 min စောင့်ပါ</p>
        </div>

        <button
          onClick={handleUpscale}
          disabled={upscaleImage.isPending || !upscaleImageUrl}
          className="w-full bg-amber-500 hover:bg-amber-400 text-black font-semibold py-3 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {upscaleImage.isPending ? (
            <>
              <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              Upscaling 4x... (~1-2 min)
            </>
          ) : (
            <>
              <ArrowUp className="w-4 h-4" strokeWidth={2} />
              Upscale 4x / ကြည်လင်ပြတ်သားစေ
            </>
          )}
        </button>

        {upscaleResultUrl && (
          <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
            <img
              src={upscaleResultUrl}
              alt="Upscaled"
              className="w-full max-h-72 object-contain"
            />
            <div className="p-3 border-t border-border/40 flex gap-2">
              <button
                onClick={() => {
                  if (upscaleResultUrl.startsWith("data:")) {
                    downloadDataUrl(upscaleResultUrl, "character-4k.png");
                  } else {
                    downloadFromUrl(upscaleResultUrl, "character-4k.png");
                  }
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 py-2.5 rounded-xl text-sm font-medium transition-all"
              >
                <Download className="w-4 h-4" strokeWidth={1.5} />
                Download 4K / ဒေါင်းလုဒ်
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
