import Terminal from "../Terminal/Terminal";
import LeftPanel from "../Panels/LeftPanel";
import RightPanel from "../Panels/RightPanel";
import TopBar from "./TopBar";
import StatusBar from "./StatusBar";
import PuzzleOverlay from "../UI/PuzzleOverlay";
import "./GameLayout.css";

export default function GameLayout() {
  return (
    <div className="game-layout">
      <div className="gl-topbar">
        <TopBar />
      </div>
      <div className="gl-left">
        <LeftPanel />
      </div>
      <div className="gl-center">
        <Terminal />
        <PuzzleOverlay />
      </div>
      <div className="gl-right">
        <RightPanel />
      </div>
      <div className="gl-statusbar">
        <StatusBar />
      </div>
    </div>
  );
}
