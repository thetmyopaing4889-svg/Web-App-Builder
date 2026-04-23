import { useState, useRef } from "react";
import { useGenerateTts } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function VoicePage() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState<"female" | "male">("female");
  const [rate, setRate] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const generateTts = useGenerateTts();
  const { toast } = useToast();

  const formatRate = (v: number) => (v >= 0 ? `+${v}%` : `${v}%`);
  const formatPitch = (v: number) => (v >= 0 ? `+${v}Hz` : `${v}Hz`);

  const handleGenerate = async () => {
    if (!text.trim()) {
      toast({ title: "Please enter text / စာသားထည့်ပါ", variant: "destructive" });
      return;
    }
    try {
      const result = await generateTts.mutateAsync({
        data: {
          text,
          voice,
          rate: formatRate(rate),
          pitch: formatPitch(pitch),
        },
      });
      setAudioUrl(result.audioUrl);
      toast({ title: "Voice generated! / အသံ ဖန်တီးပြီး" });
      setTimeout(() => audioRef.current?.play(), 100);
    } catch {
      toast({ title: "TTS failed. Make sure edge-tts is installed.", variant: "destructive" });
    }
  };

  const sampleTexts = [
    { label: "Greeting", text: "မင်္ဂလာပါ။ ကျွန်မတို့ ဗီဒီယိုကို ကြည့်ရှုပေးသောကြောင့် ကျေးဇူးတင်ပါသည်။" },
    { label: "Intro", text: "ဒီနေ့ ကျွန်မ ပုံပြင်သစ်လေးတစ်ပုဒ် ပြောပြမယ်နော်။" },
    { label: "Thingyan", text: "သင်္ကြန်ပွဲတော် မင်္ဂလာပါ။ ရေပက်ခြင်းဖြင့် ဆိုးမှုများ ဆေးကြောပါ။" },
  ];

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-foreground">Burmese Voice (TTS)</h2>
        <p className="text-muted-foreground text-sm font-myanmar">မြန်မာဘာသာ အသံပြောင်းလဲမှု</p>
      </div>

      {/* Voice Selector */}
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">Voice / အသံ</label>
        <div className="flex gap-3">
          <button
            data-testid="voice-female"
            onClick={() => setVoice("female")}
            className={`flex-1 py-3 rounded-xl border text-sm transition-all ${
              voice === "female"
                ? "bg-pink-500/10 border-pink-500/40 text-pink-400"
                : "bg-card border-border text-muted-foreground hover:border-pink-500/30"
            }`}
          >
            <div className="font-semibold">Female / မိန်းကလေး</div>
            <div className="text-xs opacity-70 mt-0.5">Nilar Neural (နီလာ)</div>
          </button>
          <button
            data-testid="voice-male"
            onClick={() => setVoice("male")}
            className={`flex-1 py-3 rounded-xl border text-sm transition-all ${
              voice === "male"
                ? "bg-blue-500/10 border-blue-500/40 text-blue-400"
                : "bg-card border-border text-muted-foreground hover:border-blue-500/30"
            }`}
          >
            <div className="font-semibold">Male / ယောကျ်ားလေး</div>
            <div className="text-xs opacity-70 mt-0.5">Thiha Neural (သီဟ)</div>
          </button>
        </div>
      </div>

      {/* Speed & Pitch */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-muted-foreground">Speed / အမြန်နှုန်း</label>
            <span className="text-sm text-primary font-mono">{formatRate(rate)}</span>
          </div>
          <input
            data-testid="slider-speed"
            type="range"
            min={-50}
            max={50}
            step={5}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground/50 mt-1">
            <span>Slow</span><span>Normal</span><span>Fast</span>
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-muted-foreground">Pitch / အမြင့်အနိမ့်</label>
            <span className="text-sm text-primary font-mono">{formatPitch(pitch)}</span>
          </div>
          <input
            data-testid="slider-pitch"
            type="range"
            min={-50}
            max={50}
            step={5}
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground/50 mt-1">
            <span>Low</span><span>Normal</span><span>High</span>
          </div>
        </div>
      </div>

      {/* Sample texts */}
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">Samples / နမူနာ</label>
        <div className="flex gap-2 flex-wrap">
          {sampleTexts.map((s) => (
            <button
              key={s.label}
              data-testid={`sample-${s.label.toLowerCase()}`}
              onClick={() => setText(s.text)}
              className="text-xs bg-card border border-border hover:border-primary/30 text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg transition-all"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Text Input */}
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">
          Text / စာသား
        </label>
        <textarea
          data-testid="input-tts-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="မြန်မာဘာသာဖြင့် ရေးပါ... သို့မဟုတ် English ဖြင့် ရေးပါ..."
          rows={5}
          className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 resize-none font-myanmar"
        />
        <div className="text-xs text-muted-foreground/50 text-right mt-1">{text.length} chars</div>
      </div>

      <button
        data-testid="button-generate-tts"
        onClick={handleGenerate}
        disabled={generateTts.isPending || !text.trim()}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {generateTts.isPending ? (
          <>
            <div className="w-4 h-4 border-2 border-primary-foreground/50 border-t-primary-foreground rounded-full animate-spin" />
            Generating... / ဖန်တီးနေသည်...
          </>
        ) : (
          "Generate Voice / အသံဖန်တီး"
        )}
      </button>

      {audioUrl && (
        <div className="bg-card border border-primary/20 rounded-xl p-4 space-y-3">
          <div className="text-sm font-medium text-foreground">Generated Audio / ဖန်တီးထားသော အသံ</div>
          <audio
            ref={audioRef}
            src={audioUrl}
            controls
            data-testid="audio-player"
            className="w-full"
          />
          <a
            href={audioUrl}
            download="myanmar-tts.mp3"
            data-testid="button-download-audio"
            className="block text-center bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 py-2 rounded-lg text-sm transition-all"
          >
            Download MP3 / ဒေါင်းလုဒ်
          </a>
        </div>
      )}
    </div>
  );
}
