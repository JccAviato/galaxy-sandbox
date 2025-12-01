import React from 'react';

interface ControlBarProps {
  running: boolean;
  onToggleRunning: () => void;
  onReset: () => void;
  timeScale: number;
  onTimeScaleChange: (value: number) => void;
  showTrails: boolean;
  onToggleTrails: () => void;
}

const ControlBar: React.FC<ControlBarProps> = ({
  running,
  onToggleRunning,
  onReset,
  timeScale,
  onTimeScaleChange,
  showTrails,
  onToggleTrails
}) => {
  return (
    <div className="control-bar">
      <button onClick={onToggleRunning}>
        {running ? 'Pause' : 'Play'}
      </button>
      <button onClick={onReset}>Reset Simulation</button>

      <div className="control-group">
        <label htmlFor="timeScale">
          Time Scale: {timeScale.toFixed(1)}x
        </label>
        <input
          id="timeScale"
          type="range"
          min={0.1}
          max={5}
          step={0.1}
          value={timeScale}
          onChange={(e) => onTimeScaleChange(Number(e.target.value))}
        />
      </div>

      <div className="control-group checkbox-group">
        <label>
          <input
            type="checkbox"
            checked={showTrails}
            onChange={onToggleTrails}
          />
          Show Orbit Trails
        </label>
      </div>
    </div>
  );
};

export default ControlBar;

