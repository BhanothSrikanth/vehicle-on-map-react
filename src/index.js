import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css"; // your styles (create if missing)
import App from "./App";

// IMPORTANT: Leaflet CSS
import "leaflet/dist/leaflet.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
