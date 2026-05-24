import { useEffect } from "react";
import { useGameStore } from "./store/gameStore";
import LoginScreen from "./pages/LoginScreen";
import WinScreen from "./pages/WinScreen";
import GameLayout from "./components/Layout/GameLayout";
import "./styles/global.css";

export default function App() {
  const { gamePhase, addLine, addLines } = useGameStore();

  useEffect(() => {
    if (gamePhase === "game") {
      const store = useGameStore.getState();
      if (store.terminalLines.length === 0) {
        addLines([
          ["  ███╗   ██╗███████╗██╗  ██╗██╗   ██╗███████╗", "art"],
          ["  ████╗  ██║██╔════╝╚██╗██╔╝██║   ██║██╔════╝", "art"],
          ["  ██╔██╗ ██║█████╗   ╚███╔╝ ██║   ██║███████╗", "art"],
          ["  ██║╚██╗██║██╔══╝   ██╔██╗ ██║   ██║╚════██║", "art"],
          ["  ██║ ╚████║███████╗██╔╝ ██╗╚██████╔╝███████║", "art"],
          ["  ╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝", "art"],
          ["", "dim"],
          ["NEXUS HACKING INTERFACE v2.4.1", "warn"],
          ["Kernel 5.15.0-nexus-dark  |  Network: ACTIVE  |  Encryption: ON", "dim"],
          ["", "dim"],
          ["Welcome, Operator. The network is live.", "success"],
          ["", "dim"],
          ["  type 'help'            — show all commands", "info"],
          ["  type 'missions'        — browse available missions", "info"],
          ["  type 'mission 0'       — accept the tutorial mission", "info"],
          ["  type 'scan 10.0.0.1'   — scan your first target", "info"],
          ["", "dim"],
          ["Good luck. Stay hidden.", "dim"],
          ["", "dim"],
        ], 0, 35);
      }
    }
  }, [gamePhase]);

  if (gamePhase === "login") return <LoginScreen />;
  if (gamePhase === "win")   return <WinScreen />;
  return <GameLayout />;
}
