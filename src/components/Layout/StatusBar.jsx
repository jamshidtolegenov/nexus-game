import { useGameStore } from "../../store/gameStore";
import { PORT_SERVICES } from "../../data/servers";
import "./StatusBar.css";

export default function StatusBar() {
  const { connected, loggedIn, scanCache, servers } = useGameStore();

  const server = connected ? servers.find((s) => s.ip === connected) : null;
  const ports = connected ? scanCache[connected] : null;

  return (
    <div className="statusbar">
      <div className="sb-item">
        <span className="sb-label">CONN</span>
        <span className="sb-val" style={{ color: connected ? "#00ff41" : "#1a5a1a" }}>
          {connected || "none"}
        </span>
      </div>

      <div className="sb-sep" />

      <div className="sb-item">
        <span className="sb-label">HOST</span>
        <span className="sb-val">{server?.hostname || "—"}</span>
      </div>

      <div className="sb-sep" />

      <div className="sb-item">
        <span className="sb-label">AUTH</span>
        <span className="sb-val" style={{ color: loggedIn ? "#00ff41" : connected ? "#ffcc00" : "#1a5a1a" }}>
          {loggedIn ? "SHELL" : connected ? "PENDING" : "none"}
        </span>
      </div>

      <div className="sb-sep" />

      <div className="sb-item">
        <span className="sb-label">PORTS</span>
        <span className="sb-val">
          {ports ? ports.map((p) => `${p}/${PORT_SERVICES[p] || "?"}`).join("  ") : "—"}
        </span>
      </div>

      <div className="sb-spacer" />

      <div className="sb-item">
        <span className="sb-label">SECURITY</span>
        <span
          className="sb-val"
          style={{
            color:
              server?.security === "hard"
                ? "#ff0040"
                : server?.security === "medium"
                ? "#ffcc00"
                : server?.security === "easy"
                ? "#00ff41"
                : "#1a5a1a",
          }}
        >
          {server?.security?.toUpperCase() || "—"}
        </span>
      </div>

      <div className="sb-sep" />

      <div className="sb-item">
        <span className="sb-label">nexus-os</span>
        <span className="sb-val" style={{ color: "#1a5a1a" }}>v2.4.1</span>
      </div>
    </div>
  );
}
