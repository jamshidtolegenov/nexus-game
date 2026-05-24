import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SERVERS } from "../data/servers";
import { MISSIONS, getRank } from "../data/missions";

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const initialState = {
  servers: deepClone(SERVERS),
  missions: deepClone(MISSIONS),
  connected: null,
  loggedIn: false,
  exp: 0,
  credits: 0,
  trace: 0,
  traceActive: false,
  activeMission: null,
  completedMissions: 0,
  inventory: [
    { id: "port-scanner", name: "Port Scanner v1", desc: "Basic port scanning", type: "tool" },
    { id: "log-wiper", name: "Log Wiper v1", desc: "Reduces trace by 35%", type: "tool" },
  ],
  downloadedFiles: [],
  scanCache: {},
  gamePhase: "login", // login | game | gameover | win
  terminalLines: [],
  commandHistory: [],
  currentDir: "~",
  showPuzzle: false,
  puzzleServer: null,
  notifications: [],
};

export const useGameStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      // ── Terminal output ──────────────────────────────
      addLine: (text, type = "info", delay = 0) => {
        if (delay > 0) {
          setTimeout(() => {
            set((s) => ({
              terminalLines: [
                ...s.terminalLines,
                { id: Date.now() + Math.random(), text, type, ts: Date.now() },
              ],
            }));
          }, delay);
        } else {
          set((s) => ({
            terminalLines: [
              ...s.terminalLines,
              { id: Date.now() + Math.random(), text, type, ts: Date.now() },
            ],
          }));
        }
      },

      addLines: (lines, baseDelay = 0, step = 60) => {
        lines.forEach(([text, type = "info"], i) => {
          get().addLine(text, type, baseDelay + i * step);
        });
      },

      clearTerminal: () => set({ terminalLines: [] }),

      pushHistory: (cmd) =>
        set((s) => ({ commandHistory: [cmd, ...s.commandHistory].slice(0, 100) })),

      // ── Trace system ─────────────────────────────────
      startTrace: (rate = 0.15) => {
        const s = get();
        if (s.traceActive) return;
        set({ traceActive: true });
        const iv = setInterval(() => {
          const cur = get();
          if (!cur.traceActive) { clearInterval(iv); return; }
          const newTrace = Math.min(100, cur.trace + rate);
          set({ trace: newTrace });
          if (newTrace >= 100) {
            clearInterval(iv);
            get()._traceDetected();
          }
        }, 500);
        set({ _traceIv: iv });
      },

      stopTrace: () => {
        const s = get();
        if (s._traceIv) clearInterval(s._traceIv);
        set({ traceActive: false, _traceIv: null });
      },

      reduceTrace: (amount) =>
        set((s) => ({ trace: Math.max(0, s.trace - amount) })),

      increaseTrace: (amount) => {
        const newTrace = Math.min(100, get().trace + amount);
        set({ trace: newTrace });
        if (newTrace >= 100) get()._traceDetected();
      },

      _traceDetected: () => {
        get().stopTrace();
        const add = get().addLine;
        add("", "info");
        add("▓▓▓▓▓ TRACE COMPLETE — YOU HAVE BEEN LOCATED ▓▓▓▓▓", "error");
        add("Hostile countermeasures engaged. Terminating session.", "error");
        add("Connection severed. 100 credits seized. -300 EXP.", "warn");
        set((s) => ({
          connected: null,
          loggedIn: false,
          trace: 0,
          traceActive: false,
          credits: Math.max(0, s.credits - 100),
          exp: Math.max(0, s.exp - 300),
        }));
      },

      // ── Server helpers ───────────────────────────────
      getServer: (ip) => get().servers.find((s) => s.ip === ip),

      compromiseServer: (ip) =>
        set((s) => ({
          servers: s.servers.map((srv) =>
            srv.ip === ip ? { ...srv, compromised: true } : srv
          ),
        })),

      unlockServer: (ip) =>
        set((s) => ({
          servers: s.servers.map((srv) =>
            srv.ip === ip ? { ...srv, locked: false } : srv
          ),
        })),

      unlockNextServer: (currentIp) => {
        const servers = get().servers;
        const idx = servers.findIndex((s) => s.ip === currentIp);
        if (idx >= 0 && idx < servers.length - 1 && servers[idx + 1].locked) {
          const next = servers[idx + 1];
          get().unlockServer(next.ip);
          get().addLine("", "info", 800);
          get().addLine(`NEW NODE DISCOVERED: ${next.ip} (${next.hostname})`, "warn", 900);
          get().addLine("Network map updated.", "dim", 1000);
        }
      },

      // ── Mission system ───────────────────────────────
      acceptMission: (id) => {
        const m = get().missions[id];
        if (!m || m.done) return false;
        set({ activeMission: id });
        return true;
      },

      checkMissionProgress: (action, serverIp, file) => {
        const { activeMission, missions } = get();
        if (activeMission === null) return;
        const m = missions[activeMission];
        if (!m || m.done) return;
        if (action === "download" && m.target === serverIp && m.file === file) {
          setTimeout(() => {
            const add = get().addLine;
            add("", "info");
            add("╔══════════════════════════════════════════╗", "success");
            add(`║  MISSION COMPLETE: ${m.name}`, "success");
            add(`║  +${m.reward}₿  /  +${m.exp} EXP`, "success");
            add("╚══════════════════════════════════════════╝", "success");
            set((s) => ({
              missions: s.missions.map((ms, i) =>
                i === activeMission ? { ...ms, done: true } : ms
              ),
              credits: s.credits + m.reward,
              exp: s.exp + m.exp,
              completedMissions: s.completedMissions + 1,
              activeMission: null,
              trace: Math.max(0, s.trace - 25),
            }));
            get().stopTrace();
            const completed = get().completedMissions;
            if (completed >= 5) {
              setTimeout(() => {
                get().addLine("", "info");
                get().addLine("ALL PRIMARY MISSIONS COMPLETE.", "warn");
                get().addLine("The void awaits at 0.0.0.0 ...", "dim");
              }, 800);
            }
          }, 400);
        }
      },

      completeFinalMission: () => {
        set({ gamePhase: "win" });
      },

      // ── Inventory ────────────────────────────────────
      addInventoryItem: (item) =>
        set((s) => ({ inventory: [...s.inventory, item] })),

      // ── Scan cache ───────────────────────────────────
      cacheScan: (ip, ports) =>
        set((s) => ({ scanCache: { ...s.scanCache, [ip]: ports } })),

      // ── Exp / credits ────────────────────────────────
      addExp: (amount) => set((s) => ({ exp: s.exp + amount })),
      addCredits: (amount) => set((s) => ({ credits: s.credits + amount })),

      // ── Puzzle ───────────────────────────────────────
      openPuzzle: (serverIp) => set({ showPuzzle: true, puzzleServer: serverIp }),
      closePuzzle: () => set({ showPuzzle: false, puzzleServer: null }),

      solvePuzzle: (serverIp) => {
        const server = get().getServer(serverIp);
        if (!server) return;
        get().closePuzzle();
        get().stopTrace();
        const add = get().addLine;
        add("PUZZLE SOLVED — Injecting authentication token...", "success");
        add(`Root access granted on ${server.hostname}.`, "success");
        set((s) => ({
          loggedIn: true,
          trace: Math.max(0, s.trace - 15),
          exp: s.exp + 100,
        }));
        get().compromiseServer(serverIp);
        get().unlockNextServer(serverIp);
        get().addInventoryItem({
          id: `shell-${serverIp}`,
          name: `Shell (${server.hostname})`,
          desc: `Root access token`,
          type: "access",
        });
        get().checkMissionProgress("login", serverIp, null);
        if (serverIp === "0.0.0.0") {
          setTimeout(() => get().completeFinalMission(), 2000);
        }
      },

      failPuzzle: () => {
        get().increaseTrace(12);
        get().addLine("Puzzle failed. Intrusion countermeasures triggered.", "error");
        get().addLine(`Trace: ${Math.round(get().trace)}%`, "warn");
      },

      // ── Game phase ───────────────────────────────────
      startGame: () => set({ gamePhase: "game" }),

      resetGame: () =>
        set({
          ...initialState,
          servers: deepClone(SERVERS),
          missions: deepClone(MISSIONS),
          terminalLines: [],
          commandHistory: [],
          gamePhase: "login",
        }),

      // ── Connection ───────────────────────────────────
      setConnected: (ip) => set({ connected: ip, loggedIn: false }),
      setLoggedIn: (v) => set({ loggedIn: v }),
      addDownloadedFile: (f) =>
        set((s) => ({
          downloadedFiles: s.downloadedFiles.includes(f)
            ? s.downloadedFiles
            : [...s.downloadedFiles, f],
        })),
    }),
    {
      name: "nexus-game-save",
      partialize: (s) => ({
        servers: s.servers,
        missions: s.missions,
        connected: s.connected,
        loggedIn: s.loggedIn,
        exp: s.exp,
        credits: s.credits,
        trace: s.trace,
        activeMission: s.activeMission,
        completedMissions: s.completedMissions,
        inventory: s.inventory,
        downloadedFiles: s.downloadedFiles,
        scanCache: s.scanCache,
        gamePhase: s.gamePhase,
        commandHistory: s.commandHistory,
      }),
    }
  )
);
