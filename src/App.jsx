import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Landing from "./pages/Landing";
import Today from "./pages/Today";
import Journal from "./pages/Journal";
import Profile from "./pages/Profile";
import CheckIn from "./pages/CheckIn";
import Equipment from "./pages/Equipment";
import Plan from "./pages/Plan";
import Session from "./pages/Session";
import Done from "./pages/Done";
import Admin from "./pages/Admin";
import AskK from "./pages/AskK";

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
        <Route path="/today" element={<Today />} />
        <Route path="/workouts" element={<Navigate to="/today" replace />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/checkin/safety" element={<Navigate to="/workout" replace />} />
        <Route path="/checkin/movement" element={<Navigate to="/workout" replace />} />
        <Route path="/workout" element={<Plan />} />
        <Route path="/workout/play" element={<Session />} />
        <Route path="/workout/done" element={<Done />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/ask" element={<AskK />} />
        {/* old addresses */}
        <Route path="/chat" element={<Navigate to="/checkin" replace />} />
        <Route path="/safety" element={<Navigate to="/workout" replace />} />
        <Route path="/check" element={<Navigate to="/workout" replace />} />
        <Route path="/plan" element={<Navigate to="/workout" replace />} />
        <Route path="/session" element={<Navigate to="/workout/play" replace />} />
        <Route path="/progress" element={<Navigate to="/journal" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
