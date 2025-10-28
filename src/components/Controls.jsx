// src/components/Controls.jsx
import React from "react";

export default function Controls({
  playing,
  onPlayPause,
  onReset,
  speed,
  onSpeedChange,
  currentPos,
  elapsedSec,
}) {
  return (
    <div className="controls">
      <div className="control-row">
        <button onClick={onPlayPause}>{playing ? "Pause" : "Play"}</button>
        <button onClick={onReset}>Reset</button>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Speed:
          <select
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
          >
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
          </select>
        </label>
      </div>

      <div className="info">
        <div>
          <strong>Position:</strong>{" "}
          {currentPos
            ? `${currentPos[0].toFixed(6)}, ${currentPos[1].toFixed(6)}`
            : "-"}
        </div>
        <div>
          <strong>Elapsed:</strong> {elapsedSec}s
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <small>
          Vehicle icon faces heading. Route drawn with Polyline. Edit{" "}
          <code>public/dummy-route.json</code> to change data.
        </small>
      </div>
    </div>
  );
}
