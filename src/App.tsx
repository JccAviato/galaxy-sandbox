import React, { useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import SceneCanvas from './components/SceneCanvas';
import ControlBar from './components/ControlBar';
import {
  Galaxy,
  Planet,
  Star,
  Vec3,
  cloneVec3,
  createVec3
} from './simulation/types';

interface SimulationState {
  galaxies: Galaxy[];
  stars: Star[];
  planets: Planet[];
}

const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const createDefaultState = (): SimulationState => {
  const galaxy: Galaxy = {
    id: 'g1',
    name: 'Milky Way',
    position: createVec3(0, 0, 0),
    color: '#4444ff'
  };

  const star: Star = {
    id: 's1',
    name: 'Sol',
    mass: 50,
    radius: 2,
    position: createVec3(0, 0, 0),
    velocity: createVec3(0, 0, 0),
    color: '#ffffaa',
    galaxyId: galaxy.id
  };

  const planet: Planet = {
    id: 'p1',
    name: 'Terra',
    mass: 1,
    radius: 1,
    position: createVec3(10, 0, 0),
    velocity: createVec3(0, 0, 3),
    color: '#00ffcc',
    starId: star.id
  };

  return {
    galaxies: [galaxy],
    stars: [star],
    planets: [planet]
  };
};

const deepCloneVec3 = (v: Vec3): Vec3 => cloneVec3(v);

const deepCloneState = (state: SimulationState): SimulationState => ({
  galaxies: state.galaxies.map((g) => ({
    ...g,
    position: deepCloneVec3(g.position)
  })),
  stars: state.stars.map((s) => ({
    ...s,
    position: deepCloneVec3(s.position),
    velocity: deepCloneVec3(s.velocity)
  })),
  planets: state.planets.map((p) => ({
    ...p,
    position: deepCloneVec3(p.position),
    velocity: deepCloneVec3(p.velocity)
  }))
});

const App: React.FC = () => {
  const initialStateRef = useRef<SimulationState | null>(null);
  if (!initialStateRef.current) {
    initialStateRef.current = deepCloneState(createDefaultState());
  }

  const [galaxies, setGalaxies] = useState<Galaxy[]>(
    deepCloneState(initialStateRef.current).galaxies
  );
  const [stars, setStars] = useState<Star[]>(
    deepCloneState(initialStateRef.current).stars
  );
  const [planets, setPlanets] = useState<Planet[]>(
    deepCloneState(initialStateRef.current).planets
  );

  const [selectedType, setSelectedType] = useState<
    'galaxy' | 'star' | 'planet' | null
  >(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [running, setRunning] = useState<boolean>(true);
  const [timeScale, setTimeScale] = useState<number>(1.0);
  const [showTrails, setShowTrails] = useState<boolean>(true);
  const [resetSignal, setResetSignal] = useState<number>(0);

  const handleSelect = (
    type: 'galaxy' | 'star' | 'planet',
    id: string
  ) => {
    setSelectedType(type);
    setSelectedId(id);
  };

  const handleUpdateGalaxy = (galaxy: Galaxy) => {
    setGalaxies((prev) =>
      prev.map((g) => (g.id === galaxy.id ? galaxy : g))
    );
  };

  const handleUpdateStar = (star: Star) => {
    setStars((prev) =>
      prev.map((s) => (s.id === star.id ? star : s))
    );
  };

  const handleUpdatePlanet = (planet: Planet) => {
    setPlanets((prev) =>
      prev.map((p) => (p.id === planet.id ? planet : p))
    );
  };

  const handleAddGalaxy = () => {
    const newGalaxy: Galaxy = {
      id: createId(),
      name: `Galaxy ${galaxies.length + 1}`,
      position: createVec3(0, 0, 0),
      color: '#6666ff'
    };
    setGalaxies((prev) => [...prev, newGalaxy]);
    setSelectedType('galaxy');
    setSelectedId(newGalaxy.id);
  };

  const handleAddStar = () => {
    if (galaxies.length === 0) return;

    const parentGalaxy =
      galaxies.find((g) => g.id === selectedId && selectedType === 'galaxy') ||
      galaxies[0];

    const newStar: Star = {
      id: createId(),
      name: `Star ${stars.length + 1}`,
      mass: 30,
      radius: 1.5,
      position: createVec3(
        parentGalaxy.position.x + 8,
        parentGalaxy.position.y,
        parentGalaxy.position.z
      ),
      velocity: createVec3(0, 0, 2),
      color: '#ffdd88',
      galaxyId: parentGalaxy.id
    };
    setStars((prev) => [...prev, newStar]);
    setSelectedType('star');
    setSelectedId(newStar.id);
  };

  const handleAddPlanet = () => {
    if (stars.length === 0) return;

    const parentStar =
      stars.find((s) => s.id === selectedId && selectedType === 'star') ||
      stars[0];

    const newPlanet: Planet = {
      id: createId(),
      name: `Planet ${planets.length + 1}`,
      mass: 1,
      radius: 0.8,
      position: createVec3(
        parentStar.position.x + 5,
        parentStar.position.y,
        parentStar.position.z
      ),
      velocity: createVec3(0, 0, 2.5),
      color: '#88ffcc',
      starId: parentStar.id
    };
    setPlanets((prev) => [...prev, newPlanet]);
    setSelectedType('planet');
    setSelectedId(newPlanet.id);
  };

  const handleDeleteSelected = () => {
    if (!selectedType || !selectedId) return;

    if (selectedType === 'galaxy') {
      const galaxyId = selectedId;
      const starsToRemove = stars.filter(
        (s) => s.galaxyId === galaxyId
      );
      const starIdsToRemove = new Set(
        starsToRemove.map((s) => s.id)
      );

      setGalaxies((prev) =>
        prev.filter((g) => g.id !== galaxyId)
      );
      setStars((prev) =>
        prev.filter((s) => s.galaxyId !== galaxyId)
      );
      setPlanets((prev) =>
        prev.filter((p) => !starIdsToRemove.has(p.starId))
      );
    } else if (selectedType === 'star') {
      const starId = selectedId;
      setStars((prev) => prev.filter((s) => s.id !== starId));
      setPlanets((prev) =>
        prev.filter((p) => p.starId !== starId)
      );
    } else if (selectedType === 'planet') {
      const planetId = selectedId;
      setPlanets((prev) =>
        prev.filter((p) => p.id !== planetId)
      );
    }

    setSelectedType(null);
    setSelectedId(null);
  };

  const handleToggleRunning = () => {
    setRunning((prev) => !prev);
  };

  const handleReset = () => {
    if (!initialStateRef.current) return;
    const resetState = deepCloneState(initialStateRef.current);
    setGalaxies(resetState.galaxies);
    setStars(resetState.stars);
    setPlanets(resetState.planets);
    setRunning(true);
    setTimeScale(1.0);
    setShowTrails(true);
    setSelectedType(null);
    setSelectedId(null);
    setResetSignal((prev) => prev + 1);
  };

  const statsText = `Galaxies: ${galaxies.length} | Stars: ${stars.length} | Planets: ${planets.length}`;

  return (
    <div className="app-container">
      <Sidebar
        galaxies={galaxies}
        stars={stars}
        planets={planets}
        selectedType={selectedType}
        selectedId={selectedId}
        onSelect={handleSelect}
        onUpdateGalaxy={handleUpdateGalaxy}
        onUpdateStar={handleUpdateStar}
        onUpdatePlanet={handleUpdatePlanet}
        onAddGalaxy={handleAddGalaxy}
        onAddStar={handleAddStar}
        onAddPlanet={handleAddPlanet}
        onDeleteSelected={handleDeleteSelected}
      />
      <div className="main-area">
        <div className="stats-overlay">
          <div>{statsText}</div>
          <div>Time Scale: {timeScale.toFixed(1)}x</div>
          <div>Status: {running ? 'Running' : 'Paused'}</div>
        </div>
        <SceneCanvas
          galaxies={galaxies}
          stars={stars}
          planets={planets}
          running={running}
          timeScale={timeScale}
          showTrails={showTrails}
          resetSignal={resetSignal}
        />
        <ControlBar
          running={running}
          onToggleRunning={handleToggleRunning}
          onReset={handleReset}
          timeScale={timeScale}
          onTimeScaleChange={setTimeScale}
          showTrails={showTrails}
          onToggleTrails={() =>
            setShowTrails((prev) => !prev)
          }
        />
      </div>
    </div>
  );
};

export default App;

