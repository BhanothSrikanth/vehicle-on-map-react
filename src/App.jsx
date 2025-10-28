import React from "react";
import MapView from "./components/MapView";
import "./index.css";

function App() {
  return (
    <div className="app-root">
      <header className="app-header">
        <h1>Vehicle Movement Simulator — React + Leaflet</h1>
        <p className="subtitle">
          Play / Pause, speed control, and vehicle rotation (faces heading)
        </p>
      </header>

      <main>
        <MapView />
      </main>

      <footer className="app-footer">
        Built with React (CRA), React-Leaflet, and Leaflet
      </footer>
    </div>
  );
}

export default App;
