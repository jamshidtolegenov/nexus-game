import { useState, useEffect } from "react";
import { useGameStore } from "../store/gameStore";
import "./LoginScreen.css";

const BOOT_LINES = [
  { text: "NEXUS//OS v2.4.1 — Initializing...", delay: 200, type: "dim" },
  { text: "Loading kernel modules...", delay: 500, type: "dim" },
  { text: "  [OK] network interface eth0", delay: 700, type: "success" },
  { text: "  [OK] encrypted tunnel tun0", delay: 900, type: "success" },
  { text: "  [OK] trace monitor daemon", delay: 1100, type: "success" },
  { text: "  [OK] log scrubber service", delay: 1300, type: "success" },
  { text: "  [!!] unauthorized access detected on eth1", delay: 1600, type: "warn" },
  { text: "  [OK] firewall countermeasures engaged", delay: 1900, type: "success" },
  { text: "Mounting encrypted filesystems...", delay: 2200, type: "dim" },
  { text: "  [OK] /dev/xvda1 — AES-256", delay: 2400, type: "success" },
  { text: "Starting NEXUS terminal interface...", delay: 2700, type: "info" },
  { text: "System ready.", delay: 3100, type: "success" },
  { text: "", delay: 3300, type: "dim" },
  { text: "Operator authentication required.", delay: 3500, type: "warn" },
];

export default function LoginScreen() {
  const { startGame } = useGameStore();
  const [lines, setLines] = useState([]);
  const [showLogin, setShowLogin] = useState(false);
  const [callsign, setCallsign] = useState("");
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    BOOT_LINES.forEach(({ text, delay, type }) => {
      setTimeout(() => {
        setLines((prev) => [...prev, { text, type, id: delay }]);
      }, delay);
    });
    setTimeout(() => {
      setBooting(false);
      setShowLogin(true);
    }, 3800);
  }, []);

  const handleStart = () => {
    if (!callsign.trim()) return;
    startGame();
  };

  const handleKey = (e) => {
    if (e.key === "Enter") handleStart();
  };

  return (
    <div className="login-screen">
      <div className="login-scanlines" />

      <div className="login-content">
        <div className="login-ascii">
          <pre className="ascii-art">{`
  ███╗   ██╗███████╗██╗  ██╗██╗   ██╗███████╗
  ████╗  ██║██╔════╝╚██╗██╔╝██║   ██║██╔════╝
  ██╔██╗ ██║█████╗   ╚███╔╝ ██║   ██║███████╗
  ██║╚██╗██║██╔══╝   ██╔██╗ ██║   ██║╚════██║
  ██║ ╚████║███████╗██╔╝ ██╗╚██████╔╝███████║
  ╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝`}</pre>
          <div className="ascii-sub">H A C K I N G &nbsp; S I M U L A T O R &nbsp; v 2 . 4</div>
        </div>

        <div className="boot-log">
          {lines.map((l) => (
            <div key={l.id} className={`boot-line bl-${l.type}`}>
              {l.text}
            </div>
          ))}
          {booting && <span className="boot-cursor">█</span>}
        </div>

        {showLogin && (
          <div className="login-box">
            <div className="login-box-header">
              ╔══ OPERATOR AUTHENTICATION ══════════════╗
            </div>
            <div className="login-box-body">
              <div className="login-field">
                <span className="login-label">callsign:</span>
                <input
                  className="login-input"
                  value={callsign}
                  onChange={(e) => setCallsign(e.target.value)}
                  onKeyDown={handleKey}
                  autoFocus
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={24}
                  placeholder="enter your callsign ..."
                />
              </div>
              <div className="login-field">
                <span className="login-label">access:</span>
                <span className="login-val">OPERATOR CLASS-A</span>
              </div>
              <div className="login-field">
                <span className="login-label">clearance:</span>
                <span className="login-val" style={{ color: "#ffcc00" }}>LEVEL 5 — TOP SECRET</span>
              </div>
            </div>
            <div className="login-box-footer">
              ╚═════════════════════════════════════════╝
            </div>
            <button
              className="login-btn"
              onClick={handleStart}
              disabled={!callsign.trim()}
            >
              [ AUTHENTICATE &amp; ENTER NEXUS ]
            </button>
            <div className="login-warning">
              WARNING: Unauthorized access to this system is a criminal offense.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
