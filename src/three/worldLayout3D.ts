import { BuildingId } from '../data/gameConfig';

export interface BuildingSlot3D {
  x: number;
  z: number;
  rotY: number;
  footprintRadius: number;
  labelHeight: number;
}

/**
 * Exact 3D world coordinates (meters) on the Persian Highland Valley:
 * - Center Fortress Courtyard: x in [-28, 28], z in [-24, 24]
 * - Southern Turquoise River: winds along z ~ +34..+40 with an Arched Stone Bridge at x = 0
 * - Western Fertile Farms (4 slots): x in [-68, -42]
 * - Eastern Zagros Mines & Gold Mint (4 slots): x in [42, 68]
 */
export const BUILDING_SLOTS_3D: Record<BuildingId, BuildingSlot3D> = {
  // ===== 12 INNER CASTLE BUILDINGS (Symmetrically Seated Inside Fortified Octagonal Walls) =====
  citadel: { x: 0, z: -15.5, rotY: 0, footprintRadius: 6.4, labelHeight: 13.5 },
  court: { x: -13.5, z: -12.5, rotY: 0.08, footprintRadius: 4.8, labelHeight: 9.8 },
  academy: { x: 13.5, z: -12.5, rotY: -0.08, footprintRadius: 4.8, labelHeight: 10.6 },

  warehouse: { x: -20.5, z: -1.5, rotY: 0.14, footprintRadius: 4.4, labelHeight: 7.4 },
  granary: { x: -9.5, z: -1.0, rotY: 0, footprintRadius: 4.4, labelHeight: 8.2 },
  market: { x: 9.5, z: -1.0, rotY: 0, footprintRadius: 4.6, labelHeight: 7.4 },
  infirmary: { x: 20.5, z: -1.5, rotY: -0.14, footprintRadius: 4.4, labelHeight: 7.8 },

  infantry_barracks: { x: -20.0, z: 11.0, rotY: 0.12, footprintRadius: 4.6, labelHeight: 8.4 },
  stables: { x: -9.5, z: 12.0, rotY: 0, footprintRadius: 4.6, labelHeight: 7.6 },
  siege_workshop: { x: 9.5, z: 12.0, rotY: 0, footprintRadius: 4.6, labelHeight: 8.2 },
  archery_range: { x: 20.0, z: 11.0, rotY: -0.12, footprintRadius: 4.5, labelHeight: 7.8 },

  wall: { x: 0, z: 23.2, rotY: 0, footprintRadius: 6.2, labelHeight: 9.4 },

  // ===== 8 OUTER VALLEY BUILDINGS (Seated on Leveled Terraces Connected by Roads) =====
  hunting_lodge: { x: -45.0, z: -22.0, rotY: 0.25, footprintRadius: 5.0, labelHeight: 7.4 },
  pasture: { x: -55.0, z: -4.0, rotY: 0.15, footprintRadius: 5.4, labelHeight: 7.2 },
  farm_north: { x: -54.0, z: 16.0, rotY: 0.1, footprintRadius: 5.5, labelHeight: 7.4 },
  farm_south: { x: -34.0, z: 50.0, rotY: -0.18, footprintRadius: 5.5, labelHeight: 7.6 },

  lumber_mill: { x: 44.0, z: -22.0, rotY: -0.25, footprintRadius: 5.2, labelHeight: 7.6 },
  quarry: { x: 56.0, z: -4.5, rotY: -0.18, footprintRadius: 5.5, labelHeight: 8.2 },
  iron_mine: { x: 56.0, z: 14.5, rotY: -0.12, footprintRadius: 5.4, labelHeight: 8.4 },
  gold_mint: { x: 42.0, z: 26.5, rotY: -0.22, footprintRadius: 5.0, labelHeight: 9.2 },
};

// Complete interconnected 3D road splines (x, z) reaching EVERY SINGLE ONE of the 20 buildings!
export interface RoadSegment3D {
  points: [number, number][];
  width: number;
  style: 'royal' | 'cobble' | 'dirt';
}

export const ROAD_NETWORK_3D: RoadSegment3D[] = [
  // Royal North-South Boulevard (North Gate -> Citadel -> Plaza -> South Gate -> Stone Bridge -> Southern Highway)
  { points: [[0, -34], [0, -18], [0, 0], [0, 23], [0, 38], [0, 56]], width: 4.8, style: 'royal' },
  // Inner East-West Imperial Avenue
  { points: [[-24, 5.2], [-12, 5.2], [0, 5.2], [12, 5.2], [24, 5.2]], width: 3.4, style: 'cobble' },
  // Upper Courtyard Collector Lane (Warehouse -> Court -> Royal Blvd -> Academy -> Infirmary)
  { points: [[-20.5, -6.2], [-13.5, -6.2], [0, -6.2], [13.5, -6.2], [20.5, -6.2]], width: 2.8, style: 'cobble' },
  // Lower Military Garrison Lane (Infantry -> Stables -> Royal Blvd -> Siege -> Archery)
  { points: [[-20.0, 17.5], [-9.5, 17.5], [0, 17.5], [9.5, 17.5], [20.0, 17.5]], width: 2.8, style: 'cobble' },
  // Vertical Courtyard Connector Lanes (linking every single inner building cleanly!)
  { points: [[-13.5, -10.5], [-13.5, -6.2], [-9.5, -6.2], [-9.5, 17.5]], width: 2.4, style: 'cobble' },
  { points: [[13.5, -10.5], [13.5, -6.2], [9.5, -6.2], [9.5, 17.5]], width: 2.4, style: 'cobble' },
  { points: [[-20.5, -6.2], [-20.5, 5.2], [-20.0, 17.5]], width: 2.3, style: 'cobble' },
  { points: [[20.5, -6.2], [20.5, 5.2], [20.0, 17.5]], width: 2.3, style: 'cobble' },

  // Outer West Valley Country Road (South Gate -> West Ring -> Hunting Lodge, Pasture, Farm North -> North Gate)
  {
    points: [
      [0, 28.5],
      [-16, 28.5],
      [-32, 24.0],
      [-41, 14.0],
      [-42, -3.0],
      [-38, -19.0],
      [-24, -29.0],
      [0, -31.0],
    ],
    width: 3.4,
    style: 'dirt',
  },
  // Spurs into the 3 West Valley Farms
  { points: [[-38, -19.0], [-45.0, -21.0]], width: 2.6, style: 'dirt' },
  { points: [[-42, -3.0], [-54.0, -3.5]], width: 2.6, style: 'dirt' },
  { points: [[-41, 14.0], [-53.0, 16.0]], width: 2.6, style: 'dirt' },
  // Southwest Riverbank Road (from South Bridge Exit -> Farm South)
  {
    points: [[0, 47.0], [-14, 51.0], [-25, 51.5], [-34.0, 50.0]],
    width: 3.0,
    style: 'dirt',
  },

  // Outer East Highland Mining Cart Road (South Gate -> Gold Mint -> Iron Mine -> Quarry -> Lumber Mill -> North Gate)
  {
    points: [
      [0, 28.5],
      [18, 28.5],
      [34, 26.5],
      [44, 15.0],
      [44, -4.0],
      [38, -20.0],
      [24, -29.0],
      [0, -31.0],
    ],
    width: 3.4,
    style: 'dirt',
  },
  // Spurs into the 4 East Highland Mines & Gold Mint
  { points: [[34, 26.5], [42.0, 26.5]], width: 2.8, style: 'cobble' },
  { points: [[44, 15.0], [55.0, 14.5]], width: 2.6, style: 'dirt' },
  { points: [[44, -4.0], [55.0, -4.5]], width: 2.6, style: 'dirt' },
  { points: [[38, -20.0], [44.0, -21.5]], width: 2.6, style: 'dirt' },
];

// Octagonal Fortress Wall Vertices (x, z) surrounding the 12 inner buildings cleanly
export const CASTLE_WALL_RING: [number, number][] = [
  [-12, -25.5],
  [-28.5, -16.5],
  [-29.5, 16.5],
  [-13.5, 23.8],
  [13.5, 23.8],
  [29.5, 16.5],
  [28.5, -16.5],
  [12, -25.5],
];

// Exact 3D Tower Positions for Archer Guards & Glowing Night Torches
export const CASTLE_TOWER_POSITIONS: [number, number][] = [
  [-12, -25.5],
  [12, -25.5],
  [-28.5, -16.5],
  [28.5, -16.5],
  [-29.5, 16.5],
  [29.5, 16.5],
  [-13.5, 23.8],
  [13.5, 23.8],
];
