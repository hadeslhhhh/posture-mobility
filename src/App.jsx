import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Landing from "./pages/Landing";
import Chat from "./pages/Chat";
import Safety from "./pages/Safety";
import MovementCheck from "./pages/MovementCheck";
import Plan from "./pages/Plan";
import Session from "./pages/Session";
import Checkin from "./pages/Checkin";
import Progress from "./pages/Progress";
import DevOverview from "./dev/Overview";
import DevPlayground from "./dev/Playground";
import DevEvals from "./dev/Evals";
import DevArchitecture from "./dev/Architecture";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/safety" element={<Safety />} />
        <Route path="/check" element={<MovementCheck />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/session" element={<Session />} />
        <Route path="/checkin" element={<Checkin />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/dev" element={<DevOverview />} />
        <Route path="/dev/playground" element={<DevPlayground />} />
        <Route path="/dev/evals" element={<DevEvals />} />
        <Route path="/dev/architecture" element={<DevArchitecture />} />
        <Route path="/evals" element={<Navigate to="/dev/evals" replace />} />
        <Route path="/how-it-works" element={<Navigate to="/dev/architecture" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
