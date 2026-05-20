import { HashRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { SessionsPage } from "./pages/SessionsPage";
import { SummaryPage } from "./pages/SummaryPage";
import { SearchPage } from "./pages/SearchPage";
import { SettingsPage } from "./pages/SettingsPage";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<SessionsPage />} />
          <Route path="summary" element={<SummaryPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
