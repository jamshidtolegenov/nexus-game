import { useState } from "react";
import { useGameStore } from "../../store/gameStore";
import "./Puzzle.css";

export default function PuzzleOverlay() {
  const { showPuzzle, puzzleServer, closePuzzle, solvePuzzle, failPuzzle, getServer } = useGameStore();
  const [answer, setAnswer] = useState("");
  const [shake, setShake] = useState(false);
  const [attempts, setAttempts] = useState(0);

  if (!showPuzzle || !puzzleServer) return null;
  const server = getServer(puzzleServer);
  if (!server) return null;

  const handleSubmit = () => {
    if (answer.trim() === server.puzzleData?.answer || answer.trim() === server.password) {
      solvePuzzle(puzzleServer);
      setAnswer("");
      setAttempts(0);
    } else {
      failPuzzle();
      setShake(true);
      setAttempts(a => a + 1);
      setAnswer("");
      setTimeout(() => setShake(false), 400);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter") handleSubmit();
    if (e.key === "Escape") { closePuzzle(); setAnswer(""); }
  };

  const renderPuzzle = () => {
    switch (server.puzzle) {
      case "base64":
        return (
          <>
            <div className="pz-type">BASE64 DECRYPTION</div>
            <p className="pz-desc">Decode this Base64 string to obtain the password:</p>
            <div className="pz-code">{server.puzzleData.encoded}</div>
            <p className="pz-hint">Hint: atob() in JS console, or use an online decoder</p>
            <p className="pz-hint2">Server hint: {server.hint}</p>
          </>
        );
      case "hint":
        return (
          <>
            <div className="pz-type">PASSWORD ANALYSIS</div>
            <p className="pz-desc">Use intelligence clues to identify the password:</p>
            <div className="pz-clue">► {server.hint}</div>
            <div className="pz-clue">► Hostname: <span className="pz-hl">{server.hostname}</span></div>
            <div className="pz-clue">► Security level: <span className="pz-hl">{server.security}</span></div>
          </>
        );
      case "caesar":
        return (
          <>
            <div className="pz-type">ROT-13 CIPHER</div>
            <p className="pz-desc">Decode this ROT-13 encrypted password:</p>
            <div className="pz-code">{server.puzzleData.encoded}</div>
            <p className="pz-hint">Each letter is shifted by 13 positions in the alphabet.</p>
            <p className="pz-hint">A→N, B→O, C→P … N→A, O→B …  Numbers and symbols unchanged.</p>
            <p className="pz-hint2">Shift={server.puzzleData.shift}  |  Hint: {server.hint}</p>
          </>
        );
      case "hex":
        return (
          <>
            <div className="pz-type">HEX → ASCII DECODE</div>
            <p className="pz-desc">Convert this hexadecimal string to ASCII text:</p>
            <div className="pz-code pz-code-sm">{server.puzzleData.hex}</div>
            <p className="pz-hint">Every 2 hex chars = 1 ASCII character.</p>
            <p className="pz-hint">e.g. 68=h, 65=e, 6c=l, 6c=l, 6f=o → "hello"</p>
            <p className="pz-hint2">Hint: {server.hint}</p>
          </>
        );
      case "multi":
        return (
          <>
            <div className="pz-type">ADVANCED INTRUSION</div>
            <p className="pz-desc">Multi-layer authentication bypass required.</p>
            <div className="pz-clue">► Security: <span style={{color:"#ff0040"}}>MAXIMUM</span></div>
            <div className="pz-clue">► Format: <span className="pz-hl">[L33T_NAME][v+N][SYMBOL]</span></div>
            <div className="pz-clue">► Hint: {server.hint}</div>
            <div className="pz-clue">► Think: NEXUS CORP, version 2, leet style</div>
          </>
        );
      case "final":
        return (
          <>
            <div className="pz-type" style={{color:"#ffcc00"}}>FINAL BARRIER</div>
            <p className="pz-desc">You've reached the edge of the network.</p>
            <div className="pz-clue" style={{color:"#aaa"}}>► {server.hint}</div>
            <div className="pz-clue" style={{color:"#555"}}>► The password has always been visible.</div>
          </>
        );
      default:
        return <p className="pz-desc">Unknown puzzle type.</p>;
    }
  };

  return (
    <div className="pz-overlay" onClick={(e) => e.target === e.currentTarget && closePuzzle()}>
      <div className={`pz-box ${shake ? "pz-shake" : ""}`}>
        <div className="pz-header">
          <span className="pz-header-title">// HACK SEQUENCE — {server.hostname.toUpperCase()}</span>
          <button className="pz-close" onClick={() => { closePuzzle(); setAnswer(""); }}>✕</button>
        </div>

        <div className="pz-body">
          {renderPuzzle()}

          {attempts > 0 && (
            <div className="pz-attempts">⚠ Failed attempts: {attempts}  (trace +{attempts * 12}%)</div>
          )}

          <div className="pz-input-row">
            <span className="pz-prompt">password:</span>
            <input
              className="pz-input"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={handleKey}
              autoFocus
              autoComplete="off"
              spellCheck={false}
              placeholder="enter decoded password ..."
            />
          </div>

          <div className="pz-buttons">
            <button className="pz-btn pz-btn-crack" onClick={handleSubmit}>
              [ CRACK ]
            </button>
            <button className="pz-btn pz-btn-abort" onClick={() => { closePuzzle(); setAnswer(""); }}>
              [ ABORT ]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
