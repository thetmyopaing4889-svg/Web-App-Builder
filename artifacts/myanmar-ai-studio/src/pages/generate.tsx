import { useState } from "react";
import { useGenerateImage, useListCharacters, useListFruits, useListCostumes, useListScenes, useListFestivals } from "@workspace/api-client-react";
import { getListCharactersQueryKey, getListFruitsQueryKey, getListCostumesQueryKey, getListScenesQueryKey, getListFestivalsQueryKey, getListGalleryQueryKey, getGetDashboardStatsQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Wand2, Sparkles, Copy, Download, ChevronDown, Zap } from "lucide-react";

const quickTemplates = [
  {
    id: "thingyan",
    label: "Thingyan Festival",
    labelMm: "သင်္ကြန်ပွဲ",
    emoji: "💦",
    prompt: "3D chibi kawaii watermelon baby character, wearing traditional Myanmar paso longyi, celebrating Thingyan water festival, splashing water, festive atmosphere, ultra detailed, 4K render, soft studio lighting, TikTok ready",
  },
  {
    id: "shwedagon",
    label: "Shwedagon Night",
    labelMm: "ရွှေတိဂုံ",
    emoji: "✨",
    prompt: "3D chibi kawaii mango baby character, wearing gaung baung traditional head wrap, in front of the golden Shwedagon Pagoda, glittering spire background, night scene, ultra detailed, 4K render, soft studio lighting, TikTok ready",
  },
  {
    id: "bagan",
    label: "Bagan Sunset",
    labelMm: "ပုဂံ နေ၀င်ချိန်",
    emoji: "🏯",
    prompt: "3D chibi kawaii coconut baby character, wearing full traditional Myanmar ceremonial outfit, among ancient Bagan pagodas at sunset, misty valley of temples, ultra detailed, 4K render, cinematic lighting, TikTok ready",
  },
  {
    id: "teashop",
    label: "Tea Shop Vibes",
    labelMm: "လက်ဖက်ရည်ဆိုင်",
    emoji: "🍵",
    prompt: "3D chibi kawaii tamarind baby character, with thanaka paste applied on cheeks, at a traditional Myanmar lahpet tea shop, low tables, colorful teacups, cozy atmosphere, ultra detailed, 4K render, warm lighting, TikTok ready",
  },
  {
    id: "thadingyut",
    label: "Light Festival",
    labelMm: "မီးထွန်းပွဲ",
    emoji: "🕯️",
    prompt: "3D chibi kawaii strawberry baby character, wearing htamein traditional Myanmar wrap skirt, during Thadingyut festival of lights, candles and lanterns glowing, nighttime celebration, ultra detailed, 4K render, TikTok ready",
  },
  {
    id: "inle",
    label: "Inle Lake",
    labelMm: "အင်းလေးကန်",
    emoji: "🚣",
    prompt: "3D chibi kawaii pineapple baby character, wearing Shan ethnic colorful costume with embroidered patterns, at Inle Lake, traditional leg-rowing fisherman style, floating gardens, ultra detailed, 4K render, soft lighting, TikTok ready",
  },
  {
    id: "market",
    label: "Street Market",
    labelMm: "ဈေးတန်း",
    emoji: "🛒",
    prompt: "3D chibi kawaii durian baby character, wearing eingyi traditional Myanmar jacket, at a vibrant Myanmar street market, colorful produce stalls, ultra detailed, 4K render, soft studio lighting, TikTok ready",
  },
  {
    id: "kachin",
    label: "Kachin Pride",
    labelMm: "ကချင် ရိုးရာ",
    emoji: "💎",
    prompt: "3D chibi kawaii jackfruit baby character, wearing Kachin ethnic festival costume with intricate silver jewelry, proud expression, ultra detailed, 4K render, vibrant colors, TikTok ready",
  },
] as const;

const providers = [
  { id: "pollinations", label: "Pollinations", labelMm: "FLUX · အမြဲ FREE", badge: "FREE", badgeColor: "text-green-400 bg-green-400/10 border-green-400/20" },
  { id: "huggingface", label: "HuggingFace", labelMm: "FLUX Schnell", badge: "FREE", badgeColor: "text-green-400 bg-green-400/10 border-green-400/20" },
  { id: "gemini", label: "Gemini", labelMm: "Google AI", badge: "FREE", badgeColor: "text-blue-400 bg-blue-400/10 border-blue-400/20" },
] as const;

const aspectRatios = [
  { id: "9:16", label: "9:16", sub: "TikTok" },
  { id: "1:1", label: "1:1", sub: "Square" },
  { id: "16:9", label: "16:9", sub: "Wide" },
] as const;

const SelectInput = ({ label, value, onChange, testid, children }: {
  label: string; value: string; onChange: (v: string) => void; testid: string; children: React.ReactNode;
}) => (
  <div className="relative">
    <select
      data-testid={testid}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full appearance-none bg-background/60 border border-border rounded-xl px-3 py-2.5 text-xs text-foreground focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all pr-8"
    >
      {children}
    </select>
    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/40 pointer-events-none" />
  </div>
);

export default function GeneratePage() {
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<"pollinations" | "huggingface" | "gemini">("pollinations");
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "1:1" | "16:9">("9:16");
  const [characterId, setCharacterId] = useState<number | undefined>();
  const [selectedFruit, setSelectedFruit] = useState("");
  const [selectedCostume, setSelectedCostume] = useState("");
  const [selectedScene, setSelectedScene] = useState("");
  const [selectedFestival, setSelectedFestival] = useState("");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const generateImage = useGenerateImage();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDownload = (url: string) => {
    // Open server proxy URL directly — server sets Content-Disposition: attachment
    // This is the most reliable approach on mobile browsers
    const proxyUrl = `/api/proxy/download?url=${encodeURIComponent(url)}`;
    window.open(proxyUrl, "_blank");
  };

  const { data: characters } = useListCharacters({ query: { queryKey: getListCharactersQueryKey() } });
  const { data: fruits } = useListFruits({ query: { queryKey: getListFruitsQueryKey() } });
  const { data: costumes } = useListCostumes({ query: { queryKey: getListCostumesQueryKey() } });
  const { data: scenes } = useListScenes({ query: { queryKey: getListScenesQueryKey() } });
  const { data: festivals } = useListFestivals({ query: { queryKey: getListFestivalsQueryKey() } });

  const buildPromptFromTemplates = () => {
    const parts: string[] = [];
    if (selectedFruit) {
      const fruit = fruits?.items.find((f) => f.id === selectedFruit);
      if (fruit) parts.push(fruit.promptText);
    }
    if (selectedCostume) {
      const costume = costumes?.items.find((c) => c.id === selectedCostume);
      if (costume) parts.push(costume.promptText);
    }
    if (selectedScene) {
      const scene = scenes?.items.find((s) => s.id === selectedScene);
      if (scene) parts.push(scene.promptText);
    }
    if (selectedFestival) {
      const festival = festivals?.items.find((f) => f.id === selectedFestival);
      if (festival) parts.push(festival.promptText);
    }
    if (parts.length > 0) {
      const base = "3D chibi kawaii cute fruit baby character, ";
      const extra = ", ultra detailed, 4K render, soft studio lighting, TikTok ready";
      setPrompt(base + parts.join(", ") + extra);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({ title: "Please enter a prompt / Prompt ထည့်ပါ", variant: "destructive" });
      return;
    }
    try {
      const result = await generateImage.mutateAsync({
        data: { prompt, provider, aspectRatio, characterId },
      });
      setGeneratedImage(result.imageUrl);
      queryClient.invalidateQueries({ queryKey: getListGalleryQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetRecentActivityQueryKey() });
      toast({ title: "Image generated! / ဓာတ်ပုံ ဖန်တီးပြီး" });
    } catch {
      toast({ title: "Generation failed / မအောင်မြင်ပါ", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0">
          <Wand2 className="w-4.5 h-4.5 text-primary" strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground leading-tight">Generate Image</h2>
          <p className="text-muted-foreground/60 text-[11px] font-myanmar">ဓာတ်ပုံ ဖန်တီးရန်</p>
        </div>
      </div>

      {/* AI Provider */}
      <div className="card-section space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AI Provider</h3>
        <div className="grid grid-cols-2 gap-2">
          {providers.map((p) => (
            <button
              key={p.id}
              data-testid={`provider-${p.id}`}
              onClick={() => setProvider(p.id)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all ${
                provider === p.id
                  ? "bg-primary/15 border-primary/40 shadow-sm shadow-primary/10"
                  : "bg-background/40 border-border hover:border-border/80 hover:bg-background/60"
              }`}
            >
              <div>
                <div className={`text-sm font-semibold leading-tight ${provider === p.id ? "text-primary" : "text-foreground"}`}>{p.label}</div>
                <div className="text-[10px] text-muted-foreground/60 font-myanmar leading-tight mt-0.5">{p.labelMm}</div>
              </div>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${p.badgeColor}`}>{p.badge}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Aspect ratio + Character row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card-section space-y-2">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Aspect Ratio</h3>
          <div className="flex gap-1.5">
            {aspectRatios.map((ar) => (
              <button
                key={ar.id}
                data-testid={`aspect-${ar.id.replace(":", "x")}`}
                onClick={() => setAspectRatio(ar.id)}
                className={`flex-1 flex flex-col items-center py-2 rounded-lg border text-center transition-all ${
                  aspectRatio === ar.id
                    ? "bg-primary/15 border-primary/40 text-primary"
                    : "bg-background/40 border-border text-muted-foreground hover:border-border/80"
                }`}
              >
                <span className="text-xs font-bold">{ar.label}</span>
                <span className="text-[9px] opacity-60">{ar.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {characters?.characters && characters.characters.length > 0 && (
          <div className="card-section space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Character</h3>
            <SelectInput
              testid="select-character"
              label="Character"
              value={characterId?.toString() ?? ""}
              onChange={(v) => setCharacterId(v ? Number(v) : undefined)}
            >
              <option value="">None / မရှိ</option>
              {characters.characters.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </SelectInput>
          </div>
        )}
      </div>

      {/* Quick Templates */}
      <div className="card-section space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-amber-400" strokeWidth={1.5} />
          <h3 className="text-xs font-semibold text-foreground">Quick Templates</h3>
          <span className="text-[9px] text-muted-foreground/50 font-myanmar">— တစ်ချက်နှိပ် Prompt ပြည့်သည်</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickTemplates.map((t) => (
            <button
              key={t.id}
              data-testid={`template-${t.id}`}
              onClick={() => setPrompt(t.prompt)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-left transition-all text-xs ${
                prompt === t.prompt
                  ? "bg-primary/15 border-primary/40 text-primary"
                  : "bg-background/50 border-border hover:border-primary/30 hover:bg-primary/5 text-foreground"
              }`}
            >
              <span>{t.emoji}</span>
              <span className="font-medium">{t.label}</span>
              <span className="text-muted-foreground/50 font-myanmar text-[10px]">{t.labelMm}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Cultural Templates */}
      <div className="card-section space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-primary/70" strokeWidth={1.5} />
            <h3 className="text-xs font-semibold text-foreground">Myanmar Cultural Templates</h3>
          </div>
          <button
            data-testid="button-build-prompt"
            onClick={buildPromptFromTemplates}
            className="text-[10px] font-semibold text-primary border border-primary/30 hover:bg-primary/10 px-2.5 py-1.5 rounded-lg transition-all"
          >
            Build Prompt
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-[10px] font-medium text-muted-foreground/70 uppercase tracking-wider">Fruit / သစ်သီး</label>
            <SelectInput testid="select-fruit" label="Fruit" value={selectedFruit} onChange={setSelectedFruit}>
              <option value="">Select...</option>
              {fruits?.items.map((f) => (
                <option key={f.id} value={f.id}>{f.name} / {f.nameMm}</option>
              ))}
            </SelectInput>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-medium text-muted-foreground/70 uppercase tracking-wider">Costume / ဝတ်စုံ</label>
            <SelectInput testid="select-costume" label="Costume" value={selectedCostume} onChange={setSelectedCostume}>
              <option value="">Select...</option>
              {costumes?.items.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </SelectInput>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-medium text-muted-foreground/70 uppercase tracking-wider">Scene / နေရာ</label>
            <SelectInput testid="select-scene" label="Scene" value={selectedScene} onChange={setSelectedScene}>
              <option value="">Select...</option>
              {scenes?.items.map((s) => (
                <option key={s.id} value={s.id}>{s.name} / {s.nameMm}</option>
              ))}
            </SelectInput>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-medium text-muted-foreground/70 uppercase tracking-wider">Festival / ပွဲတော်</label>
            <SelectInput testid="select-festival" label="Festival" value={selectedFestival} onChange={setSelectedFestival}>
              <option value="">Select...</option>
              {festivals?.items.map((f) => (
                <option key={f.id} value={f.id}>{f.name} / {f.nameMm}</option>
              ))}
            </SelectInput>
          </div>
        </div>
      </div>

      {/* Prompt */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Prompt</label>
          <button
            data-testid="button-copy-prompt"
            onClick={() => navigator.clipboard.writeText(prompt)}
            className="flex items-center gap-1 text-xs text-muted-foreground/60 hover:text-primary transition-colors"
          >
            <Copy className="w-3 h-3" />
            Copy
          </button>
        </div>
        <textarea
          data-testid="input-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your image... e.g. 3D chibi kawaii tamarind baby wearing paso at Shwedagon Pagoda..."
          rows={4}
          className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/35 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all resize-none"
        />
      </div>

      {/* Generate button */}
      <button
        data-testid="button-generate"
        onClick={handleGenerate}
        disabled={generateImage.isPending || !prompt.trim()}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30"
      >
        {generateImage.isPending ? (
          <>
            <div className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
            Generating... / ဖန်တီးနေသည်...
          </>
        ) : (
          <>
            <Wand2 className="w-4 h-4" strokeWidth={2} />
            Generate Image / ဓာတ်ပုံ ဖန်တီး
          </>
        )}
      </button>

      {/* Result */}
      {generatedImage && (
        <div className="bg-card border border-primary/20 rounded-2xl overflow-hidden shadow-lg shadow-primary/5">
          <img
            src={generatedImage}
            alt="Generated"
            data-testid="img-generated"
            className="w-full object-contain max-h-[500px]"
          />
          <div className="p-3 flex gap-2 border-t border-border/40">
            <button
              data-testid="button-download-image"
              onClick={() => handleDownload(generatedImage!)}
              className="flex-1 flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 py-2.5 rounded-xl text-sm font-medium transition-all"
            >
              <Download className="w-4 h-4" strokeWidth={1.5} />
              Download / ဒေါင်းလုဒ်
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
