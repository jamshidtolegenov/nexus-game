import { useGameStore } from "../../store/gameStore";
import { parseCommand } from "../../utils/commands";
import "./Panels.css";

export default function LeftPanel() {
  const { servers, connected, scanCache } = useGameStore();

  const handleServerClick = (ip) => {
    const store = useGameStore.getState();
    const s = store.getServer(ip);
    if (!s || (s.locked && !s.compromised)) return;
    store.addLine(`> connect ${ip}`, "cmd");
    store.pushHistory(`connect ${ip}`);
    parseCommand(`connect ${ip}`, store);
  };

  return (
    <div className="panel left-panel">
      <div className="panel-header">
        <span className="panel-title">NETWORK MAP</span>
        <span className="panel-badge">{servers.filter(s => !s.locked || s.compromised).length}/{servers.length}</span>
      </div>
      <div className="server-list">
        {servers.map((s) => {
          const isActive = connected === s.ip;
          const isLocked = s.locked && !s.compromised;
          const scanned  = !!scanCache[s.ip];
          let itemClass  = "server-item";
          if (isActive)      itemClass += " srv-active";
          if (isLocked)      itemClass += " srv-locked";
          if (s.compromised) itemClass += " srv-compromised";
          return (
            <div key={s.ip} className={itemClass} onClick={() => !isLocked && handleServerClick(s.ip)}>
              <div className="srv-ip">{isLocked ? "???.???.???.?" : s.ip}</div>
              <div className="srv-host">{isLocked ? "[ ENCRYPTED ]" : s.hostname}</div>
              <div className="srv-meta">
                <span className={`srv-sec sec-${s.compromised ? "compromised" : s.security}`}>
                  {s.compromised ? "OWNED" : s.security.toUpperCase()}
                </span>
                {scanned && !isLocked && <span className="srv-ports">{s.ports.length} ports</span>}
                {isActive && <span className="srv-conn-dot">●</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="panel-footer">
        <span className="panel-foot-text">click node to connect</span>
      </div>
    </div>
  );
}
