import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import AccuracyDetails from "./pages/AccuracyDetails";
// import CoverageDetails from "./pages/CoverageDetails";
import ReadabilityDetails from "./pages/ReadabilityDetails";
import StructureDetails from "./pages/StructureDetails";
// import Recommendations from "./pages/Recommendations";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <HashRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/accuracy" element={<AccuracyDetails />} />
          {/* <Route path="/coverage" element={<CoverageDetails />} /> */}
          <Route path="/readability" element={<ReadabilityDetails />} />
          <Route path="/structure" element={<StructureDetails />} />
          {/* <Route path="/recommendations" element={<Recommendations />} /> */}
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
