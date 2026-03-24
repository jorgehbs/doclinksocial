import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import FeedPage from "@/pages/feed-page";
import NotFound from "@/pages/not-found";

// Verificar se está sendo acessado dentro do app (via query param ?app=1)
function isFromApp(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get('app') === '1' || params.get('source') === 'doclink';
}

function AppGate() {
  if (!isFromApp()) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', padding: '2rem', textAlign: 'center', fontFamily: 'system-ui, sans-serif',
        background: 'linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%)',
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏥</div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1a1a2e', marginBottom: '0.5rem' }}>
          DocLink Comunidade
        </h1>
        <p style={{ color: '#666', maxWidth: '320px', lineHeight: 1.6 }}>
          O feed da comunidade está disponível apenas pelo app DocLink.
        </p>
        <p style={{ color: '#999', fontSize: '0.85rem', marginTop: '1rem' }}>
          Baixe o app para participar da comunidade médica.
        </p>
      </div>
    );
  }
  return <FeedPage />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={AppGate} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
