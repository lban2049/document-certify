import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import AccuracyDetails from './pages/AccuracyDetails';
import Dashboard from './pages/Dashboard';
// import Recommendations from "./pages/Recommendations";
import NotFound from './pages/NotFound';
// import CoverageDetails from "./pages/CoverageDetails";
import ReadabilityDetails from './pages/ReadabilityDetails';
import StructureDetails from './pages/StructureDetails';

const queryClient = new QueryClient();

export default function App() {
  const reportData = window.REPORT_DATA;
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <HashRouter>
          <Routes>
            {reportData ? (
              <>
                <Route path="/" element={<Dashboard reportData={reportData} />} />
                <Route path="/accuracy" element={<AccuracyDetails reportData={reportData} />} />
                <Route path="/readability" element={<ReadabilityDetails reportData={reportData} />} />
                <Route path="/structure" element={<StructureDetails reportData={reportData} />} />
              </>
            ) : null}

            {/* <Route path="/coverage" element={<CoverageDetails />} /> */}
            {/* <Route path="/recommendations" element={<Recommendations />} /> */}
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </HashRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
