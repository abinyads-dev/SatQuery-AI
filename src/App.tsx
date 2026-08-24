import { useState } from "react";
import AnalysisPage from "./components/AnalysisPage";
import CommandCenter from "./components/CommandCenter";
import LandingPage from "./components/LandingPage";

type Screen = "landing" | "command" | "analysis";

export default function App() {
  const [screen, setScreen] = useState<Screen>("landing");

  if (screen === "analysis") {
    return <AnalysisPage onBack={() => setScreen("command")} />;
  }

  if (screen === "command") {
    return <CommandCenter onNewAnalysis={() => setScreen("analysis")} />;
  }

  return <LandingPage onStartAnalysis={() => setScreen("command")} />;
}
