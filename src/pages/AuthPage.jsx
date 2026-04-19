import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Flame, Eye, EyeOff, ArrowRight, Loader } from "lucide-react";

const QUOTES = [
  "Small steps every day compound into extraordinary results.",
  "Discipline is choosing between what you want now and what you want most.",
  "You don't rise to the level of your goals, you fall to the level of your systems.",
  "The secret of getting ahead is getting started.",
];

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") await login(email, password);
      else await signup(email, password, name);
      navigate("/");
    } catch (err) {
      setError(err.message.replace("Firebase: ", "").replace(/\(auth.*\)\.?/, ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.root}>
      {/* Left panel */}
      <div style={styles.left}>
        <div style={styles.logo}>
          <Flame size={28} color="var(--accent)" />
          <span style={styles.logoText}>HabitFlow</span>
        </div>
        <div style={styles.leftContent}>
          <p style={styles.quoteText}>"{quote}"</p>
          <div style={styles.dots}>
            {[0,1,2,3].map(i => (
              <div key={i} style={{ ...styles.dot, opacity: i === 0 ? 1 : 0.3 }} />
            ))}
          </div>
        </div>
        <p style={styles.leftFooter}>Track habits. Understand patterns. Build your best self.</p>
      </div>

      {/* Right panel */}
      <div style={styles.right}>
        <div style={styles.card}>
          <h1 style={styles.heading}>
            {mode === "login" ? "Welcome back" : "Start your journey"}
          </h1>
          <p style={styles.subheading}>
            {mode === "login" ? "Sign in to your account" : "Create a free account"}
          </p>

          <form onSubmit={handleSubmit} style={styles.form}>
            {mode === "signup" && (
              <div style={styles.field}>
                <label style={styles.label}>Your name</label>
                <input
                  style={styles.input}
                  placeholder="Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <input
                style={styles.input}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  style={{ ...styles.input, paddingRight: "44px" }}
                  type={showPw ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  style={styles.eyeBtn}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <p style={styles.error}>{error}</p>}

            <button style={styles.submitBtn} type="submit" disabled={loading}>
              {loading ? (
                <Loader size={18} style={{ animation: "spin 0.8s linear infinite" }} />
              ) : (
                <>
                  {mode === "login" ? "Sign In" : "Create Account"}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p style={styles.switchText}>
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              style={styles.switchBtn}
              onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  root: {
    display: "flex",
    minHeight: "100vh",
    background: "var(--bg)",
  },
  left: {
    flex: "0 0 420px",
    background: "linear-gradient(135deg, var(--accent) 0%, #4f37d4 100%)",
    display: "flex",
    flexDirection: "column",
    padding: "40px",
    position: "relative",
    overflow: "hidden",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  logoText: {
    fontFamily: "var(--font-display)",
    fontSize: "22px",
    fontWeight: 800,
    color: "#fff",
  },
  leftContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  quoteText: {
    fontFamily: "var(--font-display)",
    fontSize: "26px",
    fontWeight: 600,
    color: "rgba(255,255,255,0.95)",
    lineHeight: 1.4,
    marginBottom: "32px",
  },
  dots: {
    display: "flex",
    gap: "8px",
  },
  dot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#fff",
  },
  leftFooter: {
    fontSize: "13px",
    color: "rgba(255,255,255,0.6)",
    lineHeight: 1.5,
  },
  right: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 24px",
  },
  card: {
    width: "100%",
    maxWidth: "400px",
    animation: "fadeUp 0.4s ease",
  },
  heading: {
    fontFamily: "var(--font-display)",
    fontSize: "32px",
    fontWeight: 800,
    color: "var(--text)",
    marginBottom: "6px",
  },
  subheading: {
    fontSize: "15px",
    color: "var(--text-2)",
    marginBottom: "36px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: 500,
    color: "var(--text-2)",
  },
  input: {
    background: "var(--bg-3)",
    border: "1.5px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    padding: "12px 14px",
    fontSize: "15px",
    color: "var(--text)",
    outline: "none",
    transition: "border-color 0.2s",
    width: "100%",
  },
  eyeBtn: {
    position: "absolute",
    right: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    color: "var(--text-3)",
    padding: "4px",
    display: "flex",
    alignItems: "center",
  },
  error: {
    fontSize: "13px",
    color: "var(--red)",
    background: "var(--red-bg)",
    padding: "10px 14px",
    borderRadius: "var(--radius-sm)",
  },
  submitBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    background: "var(--accent)",
    color: "#fff",
    border: "none",
    borderRadius: "var(--radius-sm)",
    padding: "14px",
    fontSize: "15px",
    fontWeight: 600,
    marginTop: "4px",
    transition: "opacity 0.2s, transform 0.2s",
  },
  switchText: {
    marginTop: "24px",
    textAlign: "center",
    fontSize: "14px",
    color: "var(--text-2)",
  },
  switchBtn: {
    background: "none",
    border: "none",
    color: "var(--accent)",
    fontWeight: 600,
    fontSize: "14px",
    textDecoration: "underline",
  },
};
