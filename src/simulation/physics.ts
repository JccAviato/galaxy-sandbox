import { Galaxy, Planet, Star } from './types';

export interface SimulationConfig {
  gravitationalConstant: number;
  softening: number;
  starOrbitAngularSpeed: number;
}

export const defaultSimulationConfig: SimulationConfig = {
  gravitationalConstant: 10,
  softening: 0.1,
  starOrbitAngularSpeed: 0.1
};

const rotateAroundYAxis = (
  point: { x: number; z: number },
  center: { x: number; z: number },
  angle: number
): void => {
  const dx = point.x - center.x;
  const dz = point.z - center.z;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const rx = dx * cos - dz * sin;
  const rz = dx * sin + dz * cos;
  point.x = center.x + rx;
  point.z = center.z + rz;
};

export const simulateStep = (
  galaxies: Galaxy[],
  stars: Star[],
  planets: Planet[],
  dt: number,
  config: SimulationConfig = defaultSimulationConfig
): void => {
  if (dt <= 0) return;

  const galaxyById = new Map<string, Galaxy>();
  galaxies.forEach((g) => galaxyById.set(g.id, g));

  const starById = new Map<string, Star>();
  stars.forEach((s) => starById.set(s.id, s));

  // Simple circular motion for stars around their galaxy center
  if (config.starOrbitAngularSpeed !== 0) {
    stars.forEach((star) => {
      const galaxy = galaxyById.get(star.galaxyId);
      if (!galaxy) return;

      rotateAroundYAxis(
        star.position,
        galaxy.position,
        config.starOrbitAngularSpeed * dt
      );
    });
  }

  // Planet orbits around their parent stars using simple Newtonian gravity
  planets.forEach((planet) => {
    const star = starById.get(planet.starId);
    if (!star) return;

    const dx = star.position.x - planet.position.x;
    const dy = star.position.y - planet.position.y;
    const dz = star.position.z - planet.position.z;

    const distSq = dx * dx + dy * dy + dz * dz + config.softening;
    const dist = Math.sqrt(distSq);
    if (dist === 0) {
      return;
    }

    const invDist = 1 / dist;
    const nx = dx * invDist;
    const ny = dy * invDist;
    const nz = dz * invDist;

    const accelMag = (config.gravitationalConstant * star.mass) / distSq;

    planet.velocity.x += nx * accelMag * dt;
    planet.velocity.y += ny * accelMag * dt;
    planet.velocity.z += nz * accelMag * dt;

    planet.position.x += planet.velocity.x * dt;
    planet.position.y += planet.velocity.y * dt;
    planet.position.z += planet.velocity.z * dt;
  });
};

