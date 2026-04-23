import { useState } from "react";
import { useGenerateImage, useListCharacters, useListFruits, useListCostumes, useListScenes, useListFestivals } from "@workspace/api-client-react";
import { getListCharactersQueryKey, getListFruitsQueryKey, getListCostumesQueryKey, getListScenesQueryKey, getListFestivalsQueryKey, getListGalleryQueryKey, getGetDashboardStatsQueryKey, getGetRecentActivityQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const providers = [
  { id: "pollinations", label: "Pollinations", labelMm: "အခမဲ့ (မြန်)", badge: "FREE" },
  { id: "fal", label: "fal.ai", labelMm: "FLUX Schnell", badge: "FAST" },
  { id: "huggingface", label: "HuggingFace", labelMm: "FLUX Schnell HF", badge: "FREE" },
  { id: "gemini", label: "Gemini", labelMm: "Google AI", badge: "FREE" },
] as const;

const aspectRatios = [
  { id: "9:16", label: "9:16 (TikTok)", w: 576, h: 1024 },
  { id: "1:1", label: "1:1 (Square)", w: 1024, h: 1024 },
  { id: "16:9", label: "16:9 (Wide)", w: 1024, h: 576 },
] as const;

export default function GeneratePage() {
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<"pollinations" | "huggingface" | "gemini" | "fal">("fal");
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
        data: {
          prompt,
          provider,
          aspectRatio,
          characterId,
        },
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
      <div>
        <h2 className="text-xl font-bold text-foreground">Generate Image</h2>
        <p className="text-muted-foreground text-sm font-myanmar">ဓာတ်ပုံ ဖန်တီးရန်</p>
      </div>

      {/* Provider */}
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">AI Provider</label>
        <div className="flex gap-2 flex-wrap">
          {providers.map((p) => (
            <button
              key={p.id}
              data-testid={`provider-${p.id}`}
              onClick={() => setProvider(p.id)}
              className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                provider === p.id
                  ? "bg-primary/20 border-primary/50 text-primary"
                  : "bg-card border-border text-muted-foreground hover:border-primary/30"
              }`}
            >
              <span className="font-medium">{p.label}</span>
              <span className="ml-1 text-xs text-green-400">{p.badge}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Aspect Ratio */}
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">Aspect Ratio</label>
        <div className="flex gap-2 flex-wrap">
          {aspectRatios.map((ar) => (
            <button
              key={ar.id}
              data-testid={`aspect-${ar.id.replace(":", "x")}`}
              onClick={() => setAspectRatio(ar.id)}
              className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                aspectRatio === ar.id
                  ? "bg-primary/20 border-primary/50 text-primary"
                  : "bg-card border-border text-muted-foreground hover:border-primary/30"
              }`}
            >
              {ar.label}
            </button>
          ))}
        </div>
      </div>

      {/* Character Selector */}
      {characters?.characters && characters.characters.length > 0 && (
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">
            Character / ဇာတ်ကောင် (optional)
          </label>
          <select
            data-testid="select-character"
            value={characterId ?? ""}
            onChange={(e) => setCharacterId(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground"
          >
            <option value="">No character / ဇာတ်ကောင်မရှိ</option>
            {characters.characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.nameMm ? `(${c.nameMm})` : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Cultural Templates */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Myanmar Cultural Templates</span>
          <button
            data-testid="button-build-prompt"
            onClick={buildPromptFromTemplates}
            className="text-xs text-primary border border-primary/30 hover:bg-primary/10 px-2 py-1 rounded transition-all"
          >
            Build Prompt / Prompt တည်ဆောက်
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Fruit / သစ်သီး</label>
            <select
              data-testid="select-fruit"
              value={selectedFruit}
              onChange={(e) => setSelectedFruit(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-2 py-1.5 text-xs text-foreground"
            >
              <option value="">Select...</option>
              {fruits?.items.map((f) => (
                <option key={f.id} value={f.id}>{f.name} / {f.nameMm}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Costume / ဝတ်စုံ</label>
            <select
              data-testid="select-costume"
              value={selectedCostume}
              onChange={(e) => setSelectedCostume(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-2 py-1.5 text-xs text-foreground"
            >
              <option value="">Select...</option>
              {costumes?.items.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Scene / နေရာ</label>
            <select
              data-testid="select-scene"
              value={selectedScene}
              onChange={(e) => setSelectedScene(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-2 py-1.5 text-xs text-foreground"
            >
              <option value="">Select...</option>
              {scenes?.items.map((s) => (
                <option key={s.id} value={s.id}>{s.name} / {s.nameMm}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Festival / ပွဲတော်</label>
            <select
              data-testid="select-festival"
              value={selectedFestival}
              onChange={(e) => setSelectedFestival(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-2 py-1.5 text-xs text-foreground"
            >
              <option value="">Select...</option>
              {festivals?.items.map((f) => (
                <option key={f.id} value={f.id}>{f.name} / {f.nameMm}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Prompt */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm text-muted-foreground">Prompt</label>
          <button
            data-testid="button-copy-prompt"
            onClick={() => navigator.clipboard.writeText(prompt)}
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            Copy / ကူးယူ
          </button>
        </div>
        <textarea
          data-testid="input-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your image... e.g. 3D chibi kawaii tamarind baby wearing paso at Shwedagon Pagoda..."
          rows={4}
          className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all resize-none"
        />
      </div>

      <button
        data-testid="button-generate"
        onClick={handleGenerate}
        disabled={generateImage.isPending || !prompt.trim()}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {generateImage.isPending ? (
          <>
            <div className="w-4 h-4 border-2 border-primary-foreground/50 border-t-primary-foreground rounded-full animate-spin" />
            Generating... / ဖန်တီးနေသည်...
          </>
        ) : (
          "Generate Image / ဓာတ်ပုံ ဖန်တီး"
        )}
      </button>

      {generatedImage && (
        <div className="bg-card border border-primary/20 rounded-xl overflow-hidden">
          <img
            src={generatedImage}
            alt="Generated"
            data-testid="img-generated"
            className="w-full object-contain max-h-96"
          />
          <div className="p-3 flex gap-2">
            <a
              href={generatedImage}
              download="myanmar-ai-studio.jpg"
              data-testid="button-download-image"
              className="flex-1 text-center bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 py-2 rounded-lg text-sm transition-all"
            >
              Download / ဒေါင်းလုဒ်
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
