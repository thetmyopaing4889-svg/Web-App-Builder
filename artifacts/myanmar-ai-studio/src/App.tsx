import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useGetMe } from "@workspace/api-client-react";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import AppShell from "@/components/AppShell";
import Dashboard from "@/pages/dashboard";
import GeneratePage from "@/pages/generate";
import CharactersPage from "@/pages/characters";
import GalleryPage from "@/pages/gallery";
import VoicePage from "@/pages/voice";
import VideoPage from "@/pages/video";
import ToolsPage from "@/pages/tools";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

function AuthGate() {
  const { data, isLoading } = useGetMe();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data?.authenticated) {
    return <LoginPage />;
  }

  return (
    <AppShell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/generate" component={GeneratePage} />
        <Route path="/characters" component={CharactersPage} />
        <Route path="/gallery" component={GalleryPage} />
        <Route path="/voice" component={VoicePage} />
        <Route path="/video" component={VideoPage} />
        <Route path="/tools" component={ToolsPage} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthGate />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
