import { useState } from "react";
import { useGenerateVideo, useListGallery } from "@workspace/api-client-react";
import { getListGalleryQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const providers = [
  { id: "fal", label: "fal.ai Kling Video", badge: "FAST" },
  { id: "huggingface", label: "HuggingFace LTX-Video", badge: "FREE" },
] as const;

export default function VideoPage() {
  const [selectedImageUrl, setSelectedImageUrl] = useState("");
  const [motionPrompt, setMotionPrompt] = useState("");
  const [provider, setProvider] = useState<"fal" | "huggingface">("fal");
  const [result, setResult] = useState<{ videoUrl: string; status: string; message: string } | null>(null);

  const generateVideo = useGenerateVideo();
  const { toast } = useToast();

  const { data: gallery } = useListGallery({ type: "image", limit: 20 }, {
    query: { queryKey: getListGalleryQueryKey({ type: "image", limit: 20 }) },
  });

  const handleGenerate = async () => {
    if (!motionPrompt.trim()) {
      toast({ title: "Enter motion prompt / Motion prompt ထည့်ပါ", variant: "destructive" });
      return;
    }
    const imageToUse = selectedImageUrl || gallery?.items[0]?.url || "";
    if (!imageToUse) {
      toast({ title: "Generate an image first / ဓာတ်ပုံဦးစွာ ဖန်တီးပါ", variant: "destructive" });
      return;
    }
    try {
      const res = await generateVideo.mutateAsync({
        data: {
          imageUrl: imageToUse,
          motionPrompt,
          provider,
        },
      });
      setResult({ videoUrl: res.videoUrl ?? "", status: res.status, message: res.message });
      toast({
        title: res.status === "done" ? "Video ready! / ဗီဒီယို အဆင်သင့်" : "Processing... / လုပ်ဆောင်နေသည်",
        variant: res.status === "failed" ? "destructive" : "default",
      });
    } catch {
      toast({ title: "Video generation failed", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-foreground">Video Generation</h2>
        <p className="text-muted-foreground text-sm font-myanmar">ဗီဒီယို ဖန်တီးရန်</p>
      </div>

      {/* Provider */}
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">Provider</label>
        <div className="flex gap-2 flex-wrap">
          {providers.map((p) => (
            <button
              key={p.id}
              data-testid={`video-provider-${p.id}`}
              onClick={() => setProvider(p.id)}
              className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                provider === p.id
                  ? "bg-primary/20 border-primary/50 text-primary"
                  : "bg-card border-border text-muted-foreground hover:border-primary/30"
              }`}
            >
              <span className="font-medium">{p.label}</span>
              <span className={`ml-1 text-xs ${p.badge === "FAST" ? "text-green-400" : "text-blue-400"}`}>{p.badge}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={`rounded-xl p-3 ${provider === "fal" ? "bg-green-500/10 border border-green-500/30" : "bg-amber-500/10 border border-amber-500/30"}`}>
        <p className={`text-xs ${provider === "fal" ? "text-green-400" : "text-amber-400"}`}>
          {provider === "fal"
            ? "fal.ai Kling Video — image-to-video, 5 sec clip, 9:16 portrait (TikTok ready). Takes ~2-3 minutes."
            : "HuggingFace LTX-Video — free, may take 1-3 minutes. Generates short 3-6 second clips."}
        </p>
      </div>

      {/* Image Selection */}
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">
          Source Image / ဓာတ်ပုံ ရွေးချယ်ပါ
        </label>
        {gallery?.items && gallery.items.length > 0 ? (
          <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
            {gallery.items.map((item) => (
              <div
                key={item.id}
                data-testid={`select-image-${item.id}`}
                onClick={() => setSelectedImageUrl(item.url)}
                className={`aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                  selectedImageUrl === item.url ? "border-primary" : "border-transparent hover:border-primary/30"
                }`}
              >
                <img src={item.url} alt={item.prompt} className="w-full h-full object-cover" loading="lazy" />
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-6 text-center text-muted-foreground text-sm">
            No images yet. Generate images first.
            <p className="text-xs font-myanmar mt-1">ဦးစွာ ဓာတ်ပုံများ ဖန်တီးပါ</p>
          </div>
        )}
        {selectedImageUrl && (
          <div className="mt-2 flex items-center gap-2">
            <img src={selectedImageUrl} alt="Selected" className="w-12 h-12 rounded object-cover" />
            <span className="text-xs text-primary">Selected / ရွေးချယ်ပြီး</span>
          </div>
        )}
      </div>

      {/* Motion Prompt */}
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">
          Motion Prompt / လှုပ်ရှားမှု ဖော်ပြချက်
        </label>
        <div className="flex gap-2 flex-wrap mb-2">
          {["gentle waving", "bouncing happily", "dancing traditional Myanmar dance", "slowly spinning and smiling"].map((s) => (
            <button
              key={s}
              data-testid={`motion-sample-${s.split(" ")[0]}`}
              onClick={() => setMotionPrompt(s)}
              className="text-xs bg-card border border-border hover:border-primary/30 text-muted-foreground hover:text-foreground px-2 py-1 rounded transition-all"
            >
              {s}
            </button>
          ))}
        </div>
        <textarea
          data-testid="input-motion-prompt"
          value={motionPrompt}
          onChange={(e) => setMotionPrompt(e.target.value)}
          placeholder="Describe the motion... e.g. gentle waving and smiling, bouncing happily at Thingyan festival..."
          rows={3}
          className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 resize-none"
        />
      </div>

      <button
        data-testid="button-generate-video"
        onClick={handleGenerate}
        disabled={generateVideo.isPending || !motionPrompt.trim()}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {generateVideo.isPending ? (
          <>
            <div className="w-4 h-4 border-2 border-primary-foreground/50 border-t-primary-foreground rounded-full animate-spin" />
            Generating Video... (1-3 min)
          </>
        ) : (
          "Generate Video / ဗီဒီယိုဖန်တီး"
        )}
      </button>

      {result && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          {result.status === "done" && result.videoUrl ? (
            <>
              <video
                src={result.videoUrl}
                controls
                data-testid="video-result"
                className="w-full max-h-64 bg-black"
              />
              <div className="p-3">
                <a
                  href={result.videoUrl}
                  download="myanmar-ai-video.mp4"
                  data-testid="button-download-video"
                  className="block text-center bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 py-2 rounded-lg text-sm transition-all"
                >
                  Download Video / ဒေါင်းလုဒ်
                </a>
              </div>
            </>
          ) : (
            <div className="p-4 text-center">
              <div className="text-amber-400 text-sm font-medium">{result.status === "pending" ? "Processing..." : "Status: " + result.status}</div>
              <p className="text-muted-foreground text-xs mt-1">{result.message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
