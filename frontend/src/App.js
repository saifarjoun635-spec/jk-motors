import "@/App.css";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { I18nProvider } from "@/i18n/I18nProvider";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Catalogue from "@/pages/Catalogue";
import VehicleDetail from "@/pages/VehicleDetail";
import Services from "@/pages/Services";
import About from "@/pages/About";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import Contact from "@/pages/Contact";
import RendezVous from "@/pages/RendezVous";
const AdminApp = lazy(() => import("@/admin/AdminApp"));

function App() {
  return (
    <div className="App bg-surface-900 text-white">
      <I18nProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/*" element={<Suspense fallback={<div className="min-h-screen bg-surface-900" />}><AdminApp /></Suspense>} />
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/catalogue" element={<Catalogue />} />
              <Route path="/catalogue/:id" element={<VehicleDetail />} />
              <Route path="/services" element={<Services />} />
              <Route path="/a-propos" element={<About />} />
              <Route path="/journal" element={<Blog />} />
              <Route path="/journal/:id" element={<BlogPost />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/rendez-vous" element={<RendezVous />} />
              <Route path="*" element={<Home />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </I18nProvider>
    </div>
  );
}

export default App;
