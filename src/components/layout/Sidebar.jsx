import { NavLink } from "react-router-dom";

export default function Sidebar({ navItems }) {
  return (
    <aside className="sh-sidebar" aria-label="Workspace sidebar">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `sh-nav-link ${isActive ? "is-active" : ""}`}
        >
          {item.label}
        </NavLink>
      ))}
    </aside>
  );
}
