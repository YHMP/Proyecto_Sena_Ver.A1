import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";
import PaginaPrincipal from "./pages/PaginaPrincipal";
import FAQ from "./pages/FAQ";
import AboutUs from "./pages/AboutUs";
import CrearPost from "./pages/CrearPost";
import MisDocumentos from "./pages/MisDocumentos";
import MisAplicaciones from "./pages/MisAplicaciones";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/PaginaPrincipal" element={<PaginaPrincipal />} />
          <Route path="/FAQ" element={<FAQ />} />
          <Route path="/AboutUs" element={<AboutUs />} />
          <Route path="/About_us" element={<AboutUs />} />
          <Route path="/CrearPost" element={<CrearPost />} />
          <Route path="/Crear_post" element={<CrearPost />} />
          <Route path="/MisDocumentos" element={<MisDocumentos />} />
          <Route path="/MisAplicaciones" element={<MisAplicaciones />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
