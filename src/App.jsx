import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Landing from "./pages/Landing";
import Today from "./pages/Today";
import Workouts from "./pages/Workouts";
import Journal from "./pages/Journal";
import Equipment from "./pages/Equipment";
import Profile from "./pages/Profile";
import CheckIn from "./pages/CheckIn";
import Safety from "./pages/Safety";
import MovementCheck from "./pages/MovementCheck";
import Plan from "./pages/Plan";
import Session from "./pages/Session";
import Done from "./pages/Done";
import Admin from "./pages/Admin";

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
        <Route path="/workouts" element={<Workouts />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/checkin/safety" element={<Safety />} />
        <Route path="/checkin/movement" element={<MovementCheck />} />
        <Route path="/workout" element={<Plan />} />
        <Route path="/workout/play" element={<Session />} />
        <Route path="/workout/done" element={<Done />} />
        <Route path="/admin" element={<Admin />} />
        {/* old addresses */}
        <Route path="/chat" element={<Navigate to="/checkin" replace />} />
        <Route path="/safety" element={<Navigate to="/checkin/safety" replace />} />
        <Route path="/check" element={<Navigate to="/checkin/movement" replace />} />
        <Route path="/plan" element={<Navigate to="/workout" replace />} />
        <Route path="/session" element={<Navigate to="/workout/play" replace />} />
        <Route path="/progress" element={<Navigate to="/journal" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
