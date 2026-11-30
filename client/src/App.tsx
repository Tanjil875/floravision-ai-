import { Route, Routes } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { Layout } from "./components/Layout";
import HomePage from "./pages/Home";
import IdentifyPage from "./pages/Identify";
import ExplorePage from "./pages/Explore";
import PlantDetailPage from "./pages/PlantDetail";
import LibraryPage from "./pages/Library";
import MapPage from "./pages/MapPage";
import ProfilePage from "./pages/Profile";
import SpeciesFallbackPage from "./pages/SpeciesFallback";
import NotFoundPage from "./pages/NotFound";

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/identify" element={<IdentifyPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/plant/:slug" element={<PlantDetailPage />} />
          <Route path="/species" element={<SpeciesFallbackPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </AppProvider>
  );
}
