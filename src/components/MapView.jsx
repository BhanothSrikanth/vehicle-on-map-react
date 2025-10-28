// src/components/MapView.jsx
import React, { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  useMap,
  Marker,
} from "react-leaflet";
import L from "leaflet";
import Controls from "./Controls";
import { bearing } from "../utils/geo";

// create DivIcon with inline SVG rotated by angleDeg
function createVehicleIcon(angleDeg) {
  const svg = `
    <svg width="48" height="48" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(12,12)">
        <g transform="rotate(${angleDeg})">
          <path d="M0,-10 L6,8 L0,4 L-6,8 Z" fill="#ff4d4f" stroke="#000" stroke-width="0.6" />
        </g>
      </g>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function AnimatedMarker({ position, angle }) {
  const icon = createVehicleIcon(angle || 0);
  return <Marker position={position} icon={icon} />;
}

function FitToBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (!bounds || bounds.length === 0) return;
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map, bounds]);
  return null;
}

export default function MapView() {
  const [route, setRoute] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [currentPos, setCurrentPos] = useState(null);
  const [currentAngle, setCurrentAngle] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const currentIndexRef = useRef(0);
  const rafRef = useRef(null);
  const segmentStartRef = useRef(null);

  // load route
  useEffect(() => {
    fetch("/dummy-route.json")
      .then((r) => r.json())
      .then((data) => {
        const parsed = data.map((p) => ({
          lat: p.latitude,
          lng: p.longitude,
          timestamp: p.timestamp ? new Date(p.timestamp) : null,
        }));
        setRoute(parsed);
        if (parsed.length > 0) setCurrentPos([parsed[0].lat, parsed[0].lng]);
      });
  }, []);

  // handle play / pause with RAF
  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    } else {
      if (!segmentStartRef.current) segmentStartRef.current = performance.now();
      rafRef.current = requestAnimationFrame(step);
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, speedMultiplier, route]);

  function step(ts) {
    if (!playing || route.length < 2) return;

    const idx = currentIndexRef.current;
    const a = route[idx];
    const b = route[Math.min(idx + 1, route.length - 1)];
    if (!b) {
      setPlaying(false);
      return;
    }

    let segmentMs = 3000;
    if (a.timestamp && b.timestamp) segmentMs = b.timestamp - a.timestamp;
    const adjusted = segmentMs / speedMultiplier;

    if (!segmentStartRef.current) segmentStartRef.current = ts;
    const elapsed = ts - segmentStartRef.current;
    const t = Math.min(1, elapsed / adjusted);

    // interpolate
    const lat = a.lat + (b.lat - a.lat) * t;
    const lng = a.lng + (b.lng - a.lng) * t;
    setCurrentPos([lat, lng]);

    // set heading
    const ang = bearing(a.lat, a.lng, b.lat, b.lng);
    setCurrentAngle(ang);

    // elapsed time (seconds)
    if (route[0] && route[0].timestamp) {
      const startTs = route[0].timestamp.getTime();
      const nowTs =
        a.timestamp && b.timestamp
          ? a.timestamp.getTime() +
            (b.timestamp.getTime() - a.timestamp.getTime()) * t
          : startTs + (idx * 3000 + elapsed);
      setElapsedSec(Math.round((nowTs - startTs) / 1000));
    } else {
      setElapsedSec(Math.round(idx * 3 + elapsed / 1000));
    }

    if (t >= 1 - 1e-6) {
      currentIndexRef.current = Math.min(route.length - 1, idx + 1);
      segmentStartRef.current = performance.now();
      if (currentIndexRef.current >= route.length - 1) {
        setPlaying(false);
        return;
      }
    }

    rafRef.current = requestAnimationFrame(step);
  }

  function handlePlayPause() {
    if (playing) {
      setPlaying(false);
    } else {
      if (currentIndexRef.current >= route.length - 1) {
        currentIndexRef.current = 0;
        segmentStartRef.current = null;
      }
      setPlaying(true);
    }
  }

  function handleReset() {
    setPlaying(false);
    currentIndexRef.current = 0;
    segmentStartRef.current = null;
    setCurrentAngle(0);
    if (route.length) setCurrentPos([route[0].lat, route[0].lng]);
    setElapsedSec(0);
  }

  const polyPoints = route.map((p) => [p.lat, p.lng]);

  return (
    <div className="map-container" style={{ display: "flex", flex: 1 }}>
      <div
        className="map-wrapper"
        style={{ flex: 1, height: "calc(100vh - 120px)" }}
      >
        <MapContainer
          center={
            route.length ? [route[0].lat, route[0].lng] : [17.385044, 78.486671]
          }
          zoom={15}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {polyPoints.length > 0 && (
            <Polyline
              positions={polyPoints}
              pathOptions={{ color: "#357edd", weight: 4, opacity: 0.6 }}
            />
          )}
          <FitToBounds bounds={polyPoints} />
          {currentPos && (
            <AnimatedMarker position={currentPos} angle={currentAngle} />
          )}
        </MapContainer>
      </div>

      <div className="side-panel">
        <Controls
          playing={playing}
          onPlayPause={handlePlayPause}
          onReset={handleReset}
          speed={speedMultiplier}
          onSpeedChange={(s) => setSpeedMultiplier(s)}
          currentPos={currentPos}
          elapsedSec={elapsedSec}
        />
      </div>
    </div>
  );
}
