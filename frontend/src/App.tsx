import { Component, type ReactNode } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import AlertsPage from "./pages/AlertsPage";
import PatientsPage from "./pages/PatientsPage";
import VitalsPage from "./pages/VitalsPage";
import WardsPage from "./pages/WardsPage";
import SettingsPage from "./pages/SettingsPage";

class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="p-10 bg-slate-950 text-red-500 font-mono min-h-screen">
          <h2 className="mb-4 text-lg font-bold">Runtime Error</h2>
          <pre className="whitespace-pre-wrap text-yellow-500">
            {String(this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/patients" element={<PatientsPage />} />
              <Route path="/vitals" element={<VitalsPage />} />
              <Route path="/wards" element={<WardsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </AppProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
