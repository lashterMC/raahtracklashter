import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";  // ✅ add this
import App from "./App.jsx";
import "./index.css";
import "leaflet/dist/leaflet.css";
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>   {/* ✅ now Link and Routes will work */}
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
