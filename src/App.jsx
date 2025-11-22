import React from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./Layout";

// Pages
import Dashboard from "./pages/Dashboard";
import RoutePlanner from "./pages/RoutePlanner";
import Timetables from "./pages/Timetables";
import Alerts from "./pages/Alerts";

export default function App() {
  return (
    <Routes>
      {/* Wrap everything inside Layout */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="Dashboard" element={<Dashboard />} />
        <Route path="RoutePlanner" element={<RoutePlanner />} />
        <Route path="Timetables" element={<Timetables />} />
        <Route path="Alerts" element={<Alerts />} />
      </Route>
    </Routes>
  );
}
