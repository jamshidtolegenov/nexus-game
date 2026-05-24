import { useGameStore } from "../../store/gameStore";
import { getRank } from "../../data/missions";
import "./Panels.css";

export default function RightPanel() {
  const {
    missions, activeMission, trace, traceActive,
    inventory, exp, credits, completedMissions,
  } = useGameStore();

  const rank = getRank(exp);
  const activeM = activeMission !== null ? missions[activeMission] : null;

  const traceColor =
    trace > 80 ? "#ff0040" : trace > 50 ? "#ffcc00" : "#00ff41";

  return (
    <div className="panel right-panel">
      {/* MISSION BOX */}
      <div className="panel-section">
        <div className="panel-header">
          <span className="panel-title">ACTIVE MISSION</span>
          <span className="panel-badge">{completedMissions}/{missions.length}</span>
        </div>
        {activeM ? (
          <div className="mission-content">
            <div className="mission-name">{activeM.name}</div>
            <div className="mission-desc">{activeM.desc}</div>
            <div className="mission-target">TARGET: {activeM.target}</div>
            <div className="mission-reward">
              +{activeM.reward}₿ &nbsp;/&nbsp; +{activeM.exp} EXP
            </div>
          </div>
        ) : (
          <div className="mission-empty">
            <div className="mission-empty-text">No mission active</div>
            <div className="mission-hint">type 'missions' to browse</div>
          </div>
        )}
      </div>

      {/* TRACE BOX */}
      <div className="panel-section">
        <div className="panel-header">
          <span className="panel-title">TRACE DETECTION</span>
          <span
            className="panel-badge"
            style={{ color: traceActive ? "#ff0040" : "#1a5a1a" }}
          >
            {traceActive ? "ACTIVE" : "IDLE"}
          </span>
        </div>
        <div className="trace-content">
          <div className="trace-pct" style={{ color: traceColor }}>
            {Math.round(trace)}%
          </div>
          <div className="trace-bar-wrap">
            <div
              className="trace-bar-fill"
              style={{
                width: `${trace}%`,
                background: traceColor,
                boxShadow: trace > 50 ? `0 0 8px ${traceColor}` : "none",
              }}
            />
          </div>
          <div className="trace-label" style={{ color: traceColor }}>
            {trace < 30
              ? "SYSTEM SECURE"
              : trace < 60
              ? "ACTIVITY DETECTED"
              : trace < 85
              ? "⚠ TRACE ESCALATING"
              : "CRITICAL — LOCKOUT IMMINENT"}
          </div>
          {traceActive && (
            <div className="trace-hint">type 'wipe' to reduce</div>
          )}
        </div>
      </div>

      {/* OPERATOR STATUS */}
      <div className="panel-section">
        <div className="panel-header">
          <span className="panel-title">OPERATOR</span>
        </div>
        <div className="op-content">
          <div className="op-row">
            <span className="op-label">RANK</span>
            <span className="op-val" style={{ color: rank.color }}>{rank.name}</span>
          </div>
          <div className="op-row">
            <span className="op-label">EXP</span>
            <span className="op-val">{exp}</span>
          </div>
          <div className="op-row">
            <span className="op-label">CREDITS</span>
            <span className="op-val" style={{ color: "#00ccff" }}>{credits}₿</span>
          </div>
        </div>
      </div>

      {/* INVENTORY */}
      <div className="panel-section inv-section">
        <div className="panel-header">
          <span className="panel-title">INVENTORY</span>
          <span className="panel-badge">{inventory.length}</span>
        </div>
        <div className="inv-list">
          {inventory.length === 0 ? (
            <div className="inv-empty">empty</div>
          ) : (
            inventory.slice(-12).map((item) => (
              <div key={item.id} className="inv-item">
                <span className={`inv-type inv-type-${item.type}`}>
                  [{item.type?.toUpperCase() || "ITEM"}]
                </span>
                <span className="inv-name">{item.name}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
