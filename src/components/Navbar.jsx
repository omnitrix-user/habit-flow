import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Flame, LayoutDashboard, BarChart2, Sun, Moon, LogOut } from "lucide-react";

const NAV = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/insights", label: "Insights", icon: BarChart2 },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const { pathname } = useLocation();

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>
        <Flame size={22} color="var(--accent)" />
        <span style={styles.logoText}>HabitFlow</span>
      </Link>

      <div style={styles.links}>
        {NAV.map(({ path, label, icon: Icon }) => {
          const active = pathname === path;
          return (
            <Link key={path} to={path} style={{ ...styles.link, ...(active ? styles.linkActive : {}) }}>
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </div>

      <div style={styles.right}>
        <span style={styles.userName}>{user?.displayName || user?.email?.split("@")[0]}</span>
        <button onClick={toggle} style={styles.iconBtn} title="Toggle theme">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button onClick={logout} style={styles.iconBtn} title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 32px",
    height: "60px",
    background: "var(--bg-2)",
    borderBottom: "1px solid var(--border)",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    textDecoration: "none",
  },
  logoText: {
    fontFamily: "var(--font-display)",
    fontSize: "18px",
    fontWeight: 800,
    color: "var(--text)",
  },
  links: {
    display: "flex",
    gap: "4px",
  },
  link: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "7px 14px",
    borderRadius: "var(--radius-sm)",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: 500,
    color: "var(--text-2)",
    transition: "all 0.15s",
  },
  linkActive: {
    background: "var(--accent-glow)",
    color: "var(--accent)",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  userName: {
    fontSize: "13px",
    color: "var(--text-2)",
    fontWeight: 500,
    maxWidth: "120px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  iconBtn: {
    background: "var(--bg-3)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    color: "var(--text-2)",
    width: "36px",
    height: "36px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.15s, color 0.15s",
  },
};
