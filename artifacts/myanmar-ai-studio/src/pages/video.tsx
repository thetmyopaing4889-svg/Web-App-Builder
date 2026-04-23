import { useState } from "react";
import { useGenerateVideo, useListGallery } from "@workspace/api-client-react";
import { getListGalleryQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Video, Download, CheckCircle2, Clock, Zap } from "lucide-react";

const providers = [
  {
    id: "kie" as const,
    label: "kie.ai Kling 2.6",
    labelMm: "အကောင်းဆုံး image-to-video",
    badge: "FREE",
    badgeColor: "text-green-400",
    desc: "Image-to-video · 9:16 TikTok format · 5 sec clip · ~2-3 min",
    color: "green",
  },
  {
    id: "huggingface" as const,
    label: "HuggingFace LTX-Video",
    labelMm: "text-to-video",
    badge: "FREE",
    badgeColor: "text-blue-400",
    desc: "Text-to-video · 3-6 sec · 1-3 min",
    color: "blue",
  },
] as const;

const motionSamples = [
  "gently waving and smiling",
  "bouncing happily",
  "dancing traditional Myanmar dance",
  "slowly spinning and smiling",
  "blinking eyes and tilting head",
];

export default function VideoPage() {
  const [selectedImageUrl, setSelectedImageUrl] = useState("");
  const [motionPrompt, setMotionPrompt] = useState("");
  const [provider, setProvider] = useState<"kie" | "huggingface">("kie");
  const [result, setResult] = useState<{ videoUrl: string; status: string; message: string } | null>(null);

  const generateVideo = useGenerateVideo();
  const { toast } = useToast();

  const { data: gallery } = useListGallery({ type: "image", limit: 20 }, {
    query: { queryKey: getListGalleryQueryKey({ type: "image", limit: 20 }) },
  });

  const handleGenerate = async () => {
    if (!motionPrompt.trim()) {
      toast({ title: "Motion prompt ထည့်ပါ", variant: "destructive" });
      return;
    }
    const imageToUse = selectedImageUrl || gallery?.items[0]?.url || "";
    if (provider === "kie" && !imageToUse) {
      toast({ title: "ဓာတ်ပုံ ဦးစွာ ဖန်တီးပါ — Generate page သွားပါ", variant: "destructive" });
      return;
    }
    try {
      const res = await generateVideo.mutateAsync({
        data: {
          imageUrl: imageToUse || "https://pollinations.ai/p/chibi%20baby%20fruit%20character",
          motionPrompt,
          provider,
        },
      });
      setResult({ videoUrl: res.videoUrl ?? "", status: res.status, message: res.message });
      if (res.status === "done") {
        toast({ title: "ဗီဒီယို အဆင်သင့်ပြီ! / Video ready!" });
      }
    } catch {
      toast({ title: "Video generation failed", variant: "destructive" });
    }
  };

  const handleDownloadVideo = (url: string) => {
    const proxyUrl = `/api/proxy/download?url=${encodeURIComponent(url)}`;
    window.open(proxyUrl, "_blank");
  };

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center flex-shrink-0">
          <Video className="w-4.5 h-4.5 text-blue-400" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground leading-tight">Video Generation</h2>
          <p className="text-muted-foreground/60 text-[11px] font-myanmar">TikTok ဗီဒီယို ဖန်တီးရန်</p>
        </div>
      </div>

      {/* Provider selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Provider ရွေးချယ်ပါ</label>
        <div className="grid grid-cols-2 gap-2">
          {providers.map((p) => (
            <button
              key={p.id}
              data-testid={`video-provider-${p.id}`}
              onClick={() => setProvider(p.id)}
              className={`rounded-xl p-3 border text-left transition-all ${
                provider === p.id
                  ? p.color === "green"
                    ? "bg-green-500/10 border-green-500/40"
                    : "bg-blue-500/10 border-blue-500/40"
                  : "bg-card/50 border-border hover:border-primary/20"
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <Zap className={`w-3 h-3 ${provider === p.id ? (p.color === "green" ? "text-green-400" : "text-blue-400") : "text-muted-foreground/40"}`} strokeWidth={2} />
                <span className="text-xs font-semibold text-foreground truncate">{p.label}</span>
                <span className={`text-[9px] font-bold px-1 py-0.5 rounded border ${p.color === "green" ? "text-green-400 border-green-400/30 bg-green-400/10" : "text-blue-400 border-blue-400/30 bg-blue-400/10"}`}>{p.badge}</span>
              </div>
              <p className="text-[10px] text-muted-foreground/60 leading-tight">{p.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Source Image (for kie.ai) */}
      {provider === "kie" && (
        <div className="card-section space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Source Image / ဓာတ်ပုံ ရွေး <span className="text-primary/60 normal-case font-normal">(kie.ai — image-to-video)</span>
          </h3>
          {gallery?.items && gallery.items.length > 0 ? (
            <>
              <div className="grid grid-cols-4 gap-2 max-h-44 overflow-y-auto">
                {gallery.items.map((item) => (
                  <div
                    key={item.id}
                    data-testid={`select-image-${item.id}`}
                    onClick={() => setSelectedImageUrl(item.url)}
                    className={`aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                      selectedImageUrl === item.url
                        ? "border-primary shadow-sm shadow-primary/20"
                        : "border-transparent hover:border-primary/30"
                    }`}
                  >
                    <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
              {selectedImageUrl && (
                <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl px-3 py-2">
                  <img src={selectedImageUrl} alt="Selected" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                  <span className="text-xs text-primary font-medium">Image selected / ရွေးချယ်ပြီး</span>
                </div>
              )}
            </>
          ) : (
            <div className="bg-background/50 border border-border/40 rounded-xl p-4 text-center">
              <p className="text-sm text-muted-foreground">Generate page မှာ ဦးစွာ ဓာတ်ပုံ ဖန်တီးပါ</p>
            </div>
          )}
        </div>
      )}

      {/* Motion prompt */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {provider === "kie" ? "Motion Prompt / လှုပ်ရှားမှု ဖော်ပြချက်" : "Video Prompt / ဗီဒီယို ဖော်ပြချက်"}
        </label>
        <div className="flex flex-wrap gap-1.5">
          {motionSamples.map((s) => (
            <button
              key={s}
              data-testid={`motion-sample-${s.split(" ")[0]}`}
              onClick={() => setMotionPrompt(s)}
              className={`text-[10px] font-medium px-2.5 py-1.5 rounded-full border transition-all ${
                motionPrompt === s
                  ? "bg-primary/15 border-primary/35 text-primary"
                  : "bg-card/50 border-border text-muted-foreground hover:border-primary/25 hover:text-foreground"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <textarea
          data-testid="input-motion-prompt"
          value={motionPrompt}
          onChange={(e) => setMotionPrompt(e.target.value)}
          placeholder={provider === "kie"
            ? "Describe the motion... e.g. gently waving and smiling, dancing at Thingyan festival..."
            : "Describe the video scene... e.g. 3D chibi fruit baby bouncing happily..."}
          rows={3}
          className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/35 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all resize-none"
        />
      </div>

      {/* Info box */}
      <div className={`rounded-xl p-3 border flex items-start gap-2 ${
        provider === "kie"
          ? "bg-green-500/8 border-green-500/20"
          : "bg-blue-500/8 border-blue-500/20"
      }`}>
        <Clock className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${provider === "kie" ? "text-green-400/70" : "text-blue-400/70"}`} strokeWidth={1.5} />
        <p className={`text-[10px] leading-relaxed ${provider === "kie" ? "text-green-400/80" : "text-blue-400/80"}`}>
          {provider === "kie"
            ? "kie.ai Kling 2.6 — ဓာတ်ပုံကို animate လုပ်ပေးတယ်၊ 9:16 TikTok format၊ 5 sec clip။ Generate ခေါ်ပြီး ~2-3 မိနစ် စောင့်ပါ။"
            : "HuggingFace LTX-Video — free text-to-video၊ 3-6 sec clip။ Generate ခေါ်ပြီး 1-3 မိနစ် စောင့်ပါ။"}
        </p>
      </div>

      {/* Generate button */}
      <button
        data-testid="button-generate-video"
        onClick={handleGenerate}
        disabled={generateVideo.isPending || !motionPrompt.trim()}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
      >
        {generateVideo.isPending ? (
          <>
            <div className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
            Generating... (2-3 min)
          </>
        ) : (
          <>
            <Video className="w-4 h-4" strokeWidth={2} />
            Generate Video / ဗီဒီယိုဖန်တီး
          </>
        )}
      </button>

      {/* Result */}
      {result && (
        <div className="bg-card border border-border/60 rounded-2xl overflow-hidden shadow-lg">
          {result.status === "done" && result.videoUrl && !result.videoUrl.startsWith("http") === false ? (
            <>
              <video
                src={result.videoUrl}
                controls
                autoPlay
                loop
                data-testid="video-result"
                className="w-full max-h-72 bg-black"
              />
              <div className="p-3 border-t border-border/40 flex gap-2">
                <button
                  data-testid="button-download-video"
                  onClick={() => handleDownloadVideo(result.videoUrl)}
                  className="flex-1 flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 py-2.5 rounded-xl text-sm font-medium transition-all"
                >
                  <Download className="w-4 h-4" strokeWidth={1.5} />
                  Download / ဒေါင်းလုဒ်
                </button>
              </div>
            </>
          ) : result.status === "done" && result.videoUrl ? (
            <>
              <video
                src={result.videoUrl}
                controls
                autoPlay
                loop
                data-testid="video-result"
                className="w-full max-h-72 bg-black"
              />
              <div className="p-3 border-t border-border/40">
                <button
                  data-testid="button-download-video"
                  onClick={() => handleDownloadVideo(result.videoUrl)}
                  className="w-full flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 py-2.5 rounded-xl text-sm font-medium transition-all"
                >
                  <Download className="w-4 h-4" strokeWidth={1.5} />
                  Download Video / ဗီဒီယိုဒေါင်းလုဒ်
                </button>
              </div>
            </>
          ) : (
            <div className="p-5 text-center space-y-2">
              <div className="w-10 h-10 bg-amber-400/10 rounded-full flex items-center justify-center mx-auto">
                <Clock className="w-5 h-5 text-amber-400" strokeWidth={1.5} />
              </div>
              <div className="text-amber-400 text-sm font-medium">
                {result.status === "pending" ? "Processing... / လုပ်ဆောင်နေသည်" : result.status}
              </div>
              <p className="text-muted-foreground text-xs">{result.message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
