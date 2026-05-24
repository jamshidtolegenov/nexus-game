import { useEffect, useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { getRank } from "../../data/missions";
import "./TopBar.css";

export default function TopBar() {
  const { exp, credits, completedMissions, missions, connected, loggedIn, trace, traceActive, resetGame } = useGameStore();
  const [clock, setClock] = useState("");
  const rank = getRank(exp);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setClock(
        d.getHours().toString().padStart(2, "0") + ":" +
        d.getMinutes().toString().padStart(2, "0") + ":" +
        d.getSeconds().toString().padStart(2, "0")
      );
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);

  const traceColor = trace > 80 ? "#ff0040" : trace > 50 ? "#ffcc00" : "#00ff41";

  return (
    <div className="topbar">
      <div className="topbar-logo">NEXUS<span className="logo-slash">//</span>OS</div>

      <div className="topbar-divider" />

      <div className="topbar-stat">
        <span className="ts-label">RANK</span>
        <span className="ts-val" style={{ color: rank.color }}>{rank.name}</span>
      </div>

      <div className="topbar-stat">
        <span className="ts-label">EXP</span>
        <span className="ts-val">{exp}</span>
      </div>

      <div className="topbar-stat">
        <span className="ts-label">CREDITS</span>
        <span className="ts-val" style={{ color: "#00ccff" }}>{credits}₿</span>
      </div>

      <div className="topbar-stat">
        <span className="ts-label">MISSIONS</span>
        <span className="ts-val">{completedMissions}/{missions.length}</span>
      </div>

      <div className="topbar-stat">
        <span className="ts-label">STATUS</span>
        <span className="ts-val" style={{ color: connected ? (loggedIn ? "#00ff41" : "#ffcc00") : "#2a6a2a" }}>
          {connected ? (loggedIn ? "SHELL" : "CONNECTED") : "OFFLINE"}
        </span>
      </div>

      {traceActive && (
        <div className="topbar-trace" style={{ color: traceColor }}>
          <span className="trace-icon">⚠</span>
          <span>TRACE {Math.round(trace)}%</span>
          <div
            className="trace-mini-bar"
            style={{ "--pct": `${trace}%`, "--col": traceColor }}
          />
        </div>
      )}

      <div className="topbar-spacer" />

      <div className="topbar-clock">{clock}</div>

      <button
        className="topbar-btn"
        onClick={() => {
          if (window.confirm("Reset all progress? This cannot be undone.")) resetGame();
        }}
        title="Reset game"
      >
        [RESET]
      </button>
    </div>
  );
}
