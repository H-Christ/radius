import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DemoModeProvider } from "@/contexts/DemoModeContext";
import HomeRoute from "./pages/HomeRoute";
import Auth from "./pages/Auth";
import Events from "./pages/Events";
import CheckIn from "./pages/CheckIn";
import Nearby from "./pages/Nearby";
import NearbyStandalone from "./pages/NearbyStandalone";
import TerminalPrototype from "./pages/TerminalPrototype";
import LegalPrivacy from "./pages/LegalPrivacy";
import LegalTerms from "./pages/LegalTerms";
import Privacy from "./pages/Privacy";
import Settings from "./pages/Settings";
import SavedPeople from "./pages/SavedPeople";
import HostDashboard from "./pages/HostDashboard";
import EventCreate from "./pages/EventCreate";
import EventManage from "./pages/EventManage";
import NotFound from "./pages/NotFound";
import Onboarding from "./pages/Onboarding";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <DemoModeProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/events" element={<Events />} />
          <Route path="/event/:eventId/checkin" element={<CheckIn />} />
          <Route path="/event/:eventId/nearby" element={<Nearby />} />
          <Route path="/nearby" element={<NearbyStandalone />} />
          <Route path="/terminal" element={<TerminalPrototype />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/legal/privacy" element={<LegalPrivacy />} />
          <Route path="/legal/terms" element={<LegalTerms />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/saved" element={<SavedPeople />} />
          <Route path="/host" element={<HostDashboard />} />
          <Route path="/host/create" element={<EventCreate />} />
          <Route path="/host/event/:eventId" element={<EventManage />} />
          <Route path="/onboarding" element={<Onboarding />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
    </DemoModeProvider>
  </QueryClientProvider>
);

export default App;
