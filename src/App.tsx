import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminRequireAuth } from "@/components/admin/AdminRequireAuth";
import { AppLayout } from "@/components/layout/AppLayout";
import AboutPage from "@/pages/AboutPage";
import CalculatorPage from "@/pages/CalculatorPage";
import CoinsToMinePage from "@/pages/CoinsToMinePage";
import LeaguePowerPage from "@/pages/LeaguePowerPage";
import TipMePage from "@/pages/TipMePage";
import AdminLoginPage from "@/pages/admin/AdminLoginPage";
import AdminPanelPage from "@/pages/admin/AdminPanelPage";
import AdminSystemConfigsPage from "@/pages/admin/AdminSystemConfigsPage";
import { useConfigStore } from "@/stores/useConfigStore";

export default function App() {
  const tipEnabled = useConfigStore((state) => state.tipEnabled);
  const configLoaded = useConfigStore((state) => state.isLoaded);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/calculator" replace />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/coins-to-mine" element={<CoinsToMinePage />} />
          <Route path="/league-power" element={<LeaguePowerPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/tip-me" element={configLoaded && !tipEnabled ? <Navigate to="/calculator" replace /> : <TipMePage />} />
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminLoginPage />} />
          <Route
            path="panel"
            element={
              <AdminRequireAuth>
                <AdminPanelPage />
              </AdminRequireAuth>
            }
          />
          <Route
            path="system-configs"
            element={
              <AdminRequireAuth>
                <AdminSystemConfigsPage />
              </AdminRequireAuth>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
