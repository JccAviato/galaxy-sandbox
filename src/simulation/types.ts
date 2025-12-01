export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const createVec3 = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z });

export const cloneVec3 = (v: Vec3): Vec3 => ({
  x: v.x,
  y: v.y,
  z: v.z
});

export interface Galaxy {
  id: string;
  name: string;
  position: Vec3;
  color: string;
}

export interface Star {
  id: string;
  name: string;
  mass: number;
  radius: number;
  position: Vec3;
  velocity: Vec3;
  color: string;
  galaxyId: string;
}

export interface Planet {
  id: string;
  name: string;
  mass: number;
  radius: number;
  position: Vec3;
  velocity: Vec3;
  color: string;
  starId: string;
}

