import { useRef, useEffect, useState, useCallback } from "react";
import { useGameStore } from "../../store/gameStore";
import { parseCommand } from "../../utils/commands";
import "./Terminal.css";

export default function Terminal() {
  const inputRef = useRef(null);
  const outputRef = useRef(null);
  const [inputVal, setInputVal] = useState("");
  const [histIdx, setHistIdx] = useState(-1);

  const store = useGameStore();
  const { terminalLines, commandHistory, addLine, pushHistory, connected } = store;

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [terminalLines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(() => {
    const val = inputVal.trim();
    if (!val) return;
    addLine(`> ${val}`, "cmd");
    pushHistory(val);
    setHistIdx(-1);
    setInputVal("");
    parseCommand(val, store);
  }, [inputVal, store, addLine, pushHistory]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const newIdx = Math.min(histIdx + 1, commandHistory.length - 1);
      setHistIdx(newIdx);
      setInputVal(commandHistory[newIdx] || "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const newIdx = Math.max(histIdx - 1, -1);
      setHistIdx(newIdx);
      setInputVal(newIdx < 0 ? "" : commandHistory[newIdx] || "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      // basic tab complete
      const cmds = ["scan","connect","disconnect","ping","login","logout","ls","dir","cat","download","decrypt","analyze","hack","exploit","wipe","trace","status","missions","mission","ports","whoami","inventory","ifconfig","netstat","ps","clear","help","ssh"];
      const match = cmds.find(c => c.startsWith(inputVal.toLowerCase()));
      if (match) setInputVal(match + " ");
    }
  };

  const hostname = connected
    ? store.getServer(connected)?.hostname || connected
    : "nexus";
  const prompt = `root@${hostname}:~$`;

  return (
    <div className="terminal" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-output" ref={outputRef}>
        {terminalLines.map((line) => (
          <div key={line.id} className={`term-line t-${line.type}`}>
            {line.text}
          </div>
        ))}
      </div>
      <div className="terminal-input-row">
        <span className="term-prompt">{prompt}</span>
        <input
          ref={inputRef}
          className="term-input"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          spellCheck={false}
          autoCorrect="off"
          placeholder={terminalLines.length === 0 ? "type 'help' to begin" : ""}
        />
        <span className="cursor-blink" />
      </div>
    </div>
  );
}
