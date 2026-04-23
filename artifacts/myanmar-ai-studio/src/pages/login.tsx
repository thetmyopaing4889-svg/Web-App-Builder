import { useState } from "react";
import { useLogin } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Lock, Sparkles } from "lucide-react";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const login = useLogin();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await login.mutateAsync({ data: { password } });
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      }
    } catch {
      toast({ title: "Wrong password / စကားဝှက် မှားသည်", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-5 relative overflow-hidden">
      {/* Background glow orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-primary/8 blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm relative z-10">
        {/* Logo mark */}
        <div className="text-center mb-10">
          <div className="relative inline-flex mb-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/10 border border-primary/30 flex items-center justify-center shadow-lg shadow-primary/10">
              <Sparkles className="w-9 h-9 text-primary" strokeWidth={1.5} />
            </div>
            <div className="absolute -inset-1 rounded-2xl bg-primary/10 blur-md -z-10" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Myanmar AI Studio</h1>
          <p className="text-muted-foreground/70 text-sm mt-1.5 font-myanmar tracking-wide">မြန်မာ AI ဖန်တီးမှု ပလက်ဖောင်း</p>
        </div>

        {/* Login card */}
        <div className="bg-card/80 backdrop-blur-sm border border-border/60 rounded-2xl p-6 shadow-xl shadow-black/30">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Password / စကားဝှက်
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                <input
                  data-testid="input-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-background/60 border border-border rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/15 transition-all"
                  required
                />
              </div>
            </div>

            <button
              data-testid="button-login"
              type="submit"
              disabled={login.isPending}
              className="w-full relative overflow-hidden bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:shadow-xl mt-2"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {login.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                    Logging in...
                  </>
                ) : (
                  "Login / ဝင်ရောက်"
                )}
              </span>
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground/40 mt-5">
          Personal use only — TikTok Content Creator
        </p>
      </div>
    </div>
  );
}
