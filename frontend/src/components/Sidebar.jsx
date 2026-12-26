import { NavLink } from "react-router-dom";

function Sidebar() {
  const links = [
    { name: "Dashboard", path: "/", icon: "▦" },
    { name: "Inventory", path: "/inventory", icon: "▤" },
    { name: "Sales", path: "/sales", icon: "↗" },
    { name: "Forecast", path: "/forecast", icon: "⌁" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">R</div>

        <div>
          <h2>RetailPro</h2>
          <span>RETAIL MANAGEMENT</span>
        </div>
      </div>

      <div className="sidebar-section-label">
        MAIN MENU
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            <span className="nav-icon">{link.icon}</span>
            <span>{link.name}</span>
            <span className="nav-arrow">›</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-icon">✦</div>
        <div>
          <strong>RetailPro</strong>
          <p>Smart Retail Workspace</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;