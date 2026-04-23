import { useState } from "react";
import { useLogin } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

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
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/20 border border-primary/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-primary text-2xl font-bold">AI</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Myanmar AI Studio</h1>
          <p className="text-muted-foreground text-sm mt-1 font-myanmar">မြန်မာ AI ဖန်တီးမှု ပလက်ဖောင်း</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-muted-foreground mb-2">
              Password / စကားဝှက်
            </label>
            <input
              data-testid="input-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password..."
              className="w-full bg-card border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
              required
            />
          </div>
          <button
            data-testid="button-login"
            type="submit"
            disabled={login.isPending}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-lg transition-all disabled:opacity-50"
          >
            {login.isPending ? "Logging in..." : "Login / ဝင်ရောက်"}
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground/50 mt-6">
          Personal use only — TikTok Content Creator
        </p>
      </div>
    </div>
  );
}
