import { useEffect, useState } from "react";
import { useGameStore } from "../store/gameStore";
import "./WinScreen.css";

const LINES = [
  { text: "CONNECTION ESTABLISHED — 0.0.0.0", delay: 0, type: "success" },
  { text: "", delay: 400 },
  { text: "You have reached the end of the network.", delay: 700, type: "info" },
  { text: "Six servers. Six missions. One ghost.", delay: 1100, type: "info" },
  { text: "", delay: 1400 },
  { text: "NEXUS Corp's surveillance program — exposed.", delay: 1700, type: "warn" },
  { text: "47 fabricated identities — neutralized.", delay: 2100, type: "warn" },
  { text: "Financial fraud evidence — secured.", delay: 2500, type: "warn" },
  { text: "", delay: 2800 },
  { text: "They never found you.", delay: 3100, type: "success" },
  { text: "You were never there.", delay: 3500, type: "success" },
  { text: "", delay: 3800 },
  { text: "G H O S T  I N  T H E  M A C H I N E", delay: 4200, type: "cyan" },
  { text: "", delay: 4600 },
  { text: "[ GAME COMPLETE ]", delay: 5000, type: "big" },
];

export default function WinScreen() {
  const { exp, credits, completedMissions, missions, resetGame } = useGameStore();
  const [lines, setLines] = useState([]);
  const [showStats, setShowStats] = useState(false);

  useEffect(() => {
    LINES.forEach(({ text, delay, type = "dim" }) => {
      setTimeout(() => {
        setLines((p) => [...p, { text, type, id: delay + Math.random() }]);
      }, delay);
    });
    setTimeout(() => setShowStats(true), 5600);
  }, []);

  return (
    <div className="win-screen">
      <div className="win-scanlines" />
      <div className="win-content">
        <div className="win-log">
          {lines.map((l) => (
            <div key={l.id} className={`win-line wl-${l.type}`}>{l.text || "\u00A0"}</div>
          ))}
        </div>

        {showStats && (
          <div className="win-stats">
            <div className="ws-title">// MISSION DEBRIEF</div>
            <div className="ws-row"><span>Total EXP</span><span>{exp}</span></div>
            <div className="ws-row"><span>Credits Earned</span><span style={{color:"#00ccff"}}>{credits}₿</span></div>
            <div className="ws-row"><span>Missions Complete</span><span>{completedMissions}/{missions.length}</span></div>
            <div className="ws-row"><span>Final Rank</span><span style={{color:"#ffcc00"}}>System God</span></div>
            <button className="win-btn" onClick={resetGame}>
              [ PLAY AGAIN ]
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
