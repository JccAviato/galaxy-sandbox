import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { Galaxy, Planet, Star, cloneVec3 } from '../simulation/types';
import { defaultSimulationConfig, simulateStep } from '../simulation/physics';

interface SceneCanvasProps {
  galaxies: Galaxy[];
  stars: Star[];
  planets: Planet[];
  running: boolean;
  timeScale: number;
  showTrails: boolean;
  resetSignal: number;
}

interface PlanetTrail {
  line: THREE.Line;
  positions: Float32Array;
  maxPoints: number;
  index: number;
}

type RuntimeGalaxy = Galaxy & { mesh: THREE.Mesh };
type RuntimeStar = Star & { mesh: THREE.Mesh };
type RuntimePlanet = Planet & { mesh: THREE.Mesh; trail?: PlanetTrail };

const SceneCanvas: React.FC<SceneCanvasProps> = ({
  galaxies,
  stars,
  planets,
  running,
  timeScale,
  showTrails,
  resetSignal
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const objectsGroupRef = useRef<THREE.Group | null>(null);

  const runtimeGalaxiesRef = useRef<RuntimeGalaxy[]>([]);
  const runtimeStarsRef = useRef<RuntimeStar[]>([]);
  const runtimePlanetsRef = useRef<RuntimePlanet[]>([]);

  const runningRef = useRef<boolean>(running);
  const timeScaleRef = useRef<number>(timeScale);
  const showTrailsRef = useRef<boolean>(showTrails);

  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    timeScaleRef.current = timeScale;
  }, [timeScale]);

  useEffect(() => {
    showTrailsRef.current = showTrails;
    // Toggle visibility of existing trails
    runtimePlanetsRef.current.forEach((planet) => {
      if (planet.trail) {
        planet.trail.line.visible = showTrails;
      }
    });
  }, [showTrails]);

  const clearObjectsGroup = () => {
    const group = objectsGroupRef.current;
    if (!group) return;

    const children = [...group.children];
    children.forEach((child) => {
      group.remove(child);
      const mesh = child as THREE.Mesh;
      const line = child as THREE.Line;

      if ((mesh as any).geometry) {
        (mesh as any).geometry.dispose();
      }

      const material = (mesh as any).material;
      if (material) {
        if (Array.isArray(material)) {
          material.forEach((m) => m.dispose());
        } else {
          material.dispose();
        }
      }

      if (line.geometry) {
        line.geometry.dispose();
      }
    });
  };

  const initRuntimeObjects = () => {
    if (!objectsGroupRef.current) return;

    clearObjectsGroup();

    const group = objectsGroupRef.current;

    const runtimeGalaxies: RuntimeGalaxy[] = [];
    const runtimeStars: RuntimeStar[] = [];
    const runtimePlanets: RuntimePlanet[] = [];

    const galaxyGeometry = new THREE.SphereGeometry(4, 24, 24);
    const starGeometry = new THREE.SphereGeometry(1.5, 20, 20);
    const planetGeometry = new THREE.SphereGeometry(0.6, 16, 16);

    // Galaxies
    galaxies.forEach((g) => {
      const gCopy: Galaxy = {
        ...g,
        position: cloneVec3(g.position)
      };

      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(gCopy.color),
        emissive: new THREE.Color(gCopy.color),
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.6
      });

      const mesh = new THREE.Mesh(galaxyGeometry.clone(), material);
      mesh.position.set(
        gCopy.position.x,
        gCopy.position.y,
        gCopy.position.z
      );

      group.add(mesh);

      runtimeGalaxies.push({
        ...gCopy,
        mesh
      });
    });

    // Stars
    stars.forEach((s) => {
      const sCopy: Star = {
        ...s,
        position: cloneVec3(s.position),
        velocity: cloneVec3(s.velocity)
      };

      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(sCopy.color),
        emissive: new THREE.Color(sCopy.color),
        emissiveIntensity: 1.0
      });

      const mesh = new THREE.Mesh(starGeometry.clone(), material);
      mesh.scale.setScalar(sCopy.radius);
      mesh.position.set(
        sCopy.position.x,
        sCopy.position.y,
        sCopy.position.z
      );

      group.add(mesh);

      runtimeStars.push({
        ...sCopy,
        mesh
      });
    });

    // Planets
    planets.forEach((p) => {
      const pCopy: Planet = {
        ...p,
        position: cloneVec3(p.position),
        velocity: cloneVec3(p.velocity)
      };

      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pCopy.color)
      });

      const mesh = new THREE.Mesh(planetGeometry.clone(), material);
      mesh.scale.setScalar(pCopy.radius);
      mesh.position.set(
        pCopy.position.x,
        pCopy.position.y,
        pCopy.position.z
      );

      group.add(mesh);

      let trail: PlanetTrail | undefined;
      const maxPoints = 200;
      const positions = new Float32Array(maxPoints * 3);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
      );
      geometry.setDrawRange(0, maxPoints);

      const trailMaterial = new THREE.LineBasicMaterial({
        color: new THREE.Color(pCopy.color),
        transparent: true,
        opacity: 0.6
      });

      const line = new THREE.Line(geometry, trailMaterial);
      line.visible = showTrailsRef.current;
      group.add(line);

      trail = {
        line,
        positions,
        maxPoints,
        index: 0
      };

      runtimePlanets.push({
        ...pCopy,
        mesh,
        trail
      });
    });

    runtimeGalaxiesRef.current = runtimeGalaxies;
    runtimeStarsRef.current = runtimeStars;
    runtimePlanetsRef.current = runtimePlanets;
  };

  const updatePlanetTrails = (dt: number) => {
    if (!showTrailsRef.current) {
      return;
    }

    runtimePlanetsRef.current.forEach((planet) => {
      if (!planet.trail) return;

      const { positions, maxPoints, line } = planet.trail;
      let { index } = planet.trail;

      const posIndex = index * 3;
      positions[posIndex] = planet.position.x;
      positions[posIndex + 1] = planet.position.y;
      positions[posIndex + 2] = planet.position.z;

      index = (index + 1) % maxPoints;
      planet.trail.index = index;

      const positionAttr = line.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      positionAttr.needsUpdate = true;
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000010);

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 40, 80);

    const renderer = new THREE.WebGLRenderer({
      antialias: true
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(50, 50, 20);

    scene.add(ambientLight);
    scene.add(directionalLight);

    const objectsGroup = new THREE.Group();
    scene.add(objectsGroup);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;
    objectsGroupRef.current = objectsGroup;

    initRuntimeObjects();

    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) {
        return;
      }
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    let lastTime = performance.now();

    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      const now = performance.now();
      const deltaSeconds = (now - lastTime) / 1000;
      lastTime = now;

      const sceneCurrent = sceneRef.current;
      const cameraCurrent = cameraRef.current;
      const rendererCurrent = rendererRef.current;
      const controlsCurrent = controlsRef.current;

      if (!sceneCurrent || !cameraCurrent || !rendererCurrent) {
        return;
      }

      if (runningRef.current) {
        const dt = deltaSeconds * timeScaleRef.current;
        simulateStep(
          runtimeGalaxiesRef.current,
          runtimeStarsRef.current,
          runtimePlanetsRef.current,
          dt,
          defaultSimulationConfig
        );

        runtimeStarsRef.current.forEach((star) => {
          star.mesh.position.set(
            star.position.x,
            star.position.y,
            star.position.z
          );
        });

        runtimePlanetsRef.current.forEach((planet) => {
          planet.mesh.position.set(
            planet.position.x,
            planet.position.y,
            planet.position.z
          );
        });

        updatePlanetTrails(deltaSeconds);
      }

      if (controlsCurrent) {
        controlsCurrent.update();
      }

      rendererCurrent.render(sceneCurrent, cameraCurrent);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      clearObjectsGroup();
      if (controlsRef.current) {
        controlsRef.current.dispose();
      }
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    initRuntimeObjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [galaxies, stars, planets, resetSignal]);

  return <div className="canvas-wrapper" ref={containerRef} />;
};

export default SceneCanvas;

