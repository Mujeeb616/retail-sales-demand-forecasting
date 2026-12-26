import { StoreProvider } from "./context/StoreContext";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Inventory from "./pages/Inventory";
import Sales from "./pages/Sales";
import Forecast from "./pages/Forecast";

import Sidebar from "./components/Sidebar";

function AppLayout() {
  const location = useLocation();

  const hideSidebar = ["/login", "/register"].includes(
    location.pathname
  );

  const pageTitles = {
    "/": "Dashboard",
    "/inventory": "Inventory",
    "/sales": "Sales Management",
    "/forecast": "Demand Forecasting",
  };

  return (
    <div className={hideSidebar ? "auth-layout" : "app-shell"}>
      {!hideSidebar && <Sidebar />}

      <main className={hideSidebar ? "auth-main" : "app-main"}>
        {!hideSidebar && (
          <header className="topbar">
            <div>
              <span className="topbar-label">WORKSPACE</span>
              <h2>{pageTitles[location.pathname] || "RetailPro"}</h2>
            </div>

            <div className="topbar-right">
              <span className="system-status">
                <span className="status-dot"></span>
                System Online
              </span>

              <div className="topbar-avatar">R</div>
            </div>
          </header>
        )}

        <div className={hideSidebar ? "" : "page-content"}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/forecast" element={<Forecast />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppLayout />
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;