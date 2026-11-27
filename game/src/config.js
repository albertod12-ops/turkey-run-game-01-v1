// Gobble Dash — tuning constants. One place for every number the game
// balances on, so a tweak here retunes the whole run.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;

export const TURKEY_X = 230;
export const TURKEY_W = 64;
export const TURKEY_H = 74;
export const TURKEY_DUCK_H = 46;
export const GRAVITY = 2600;
export const JUMP_V = -980;
export const DUCK_TIME_MAX = 0.9;

export const START_SPEED = 330;
export const MAX_SPEED = 640;
export const SPEED_PER_METER = 0.22;
export const METERS_PER_PX = 1 / 50;

export const ESCAPE_DISTANCE_M = 1500;
export const FARMER_START_GAP = 150;
export const FARMER_RECOVER_PER_SEC = 7;
export const FARMER_HIT_PENALTY = 52;
export const FARMER_NEAR_WARN = 70;

export const START_LIVES = 3;
export const CORN_SCORE = 10;
export const PIE_SCORE = 50;
export const METER_SCORE = 1;

export const STAGES = [
  { from: 0, name: 'FARMYARD', skyTop: '#ffb347', skyBot: '#ffe9a8', hill: '#8a9a3b', hillFar: '#b5a642', ground: '#c98a3d', groundLine: '#8a5a1e', label: 'THE FARMYARD' },
  { from: 500, name: 'BARN', skyTop: '#e2703a', skyBot: '#ffd28a', hill: '#7d5a2e', hillFar: '#a67c3d', ground: '#a8642f', groundLine: '#6e3f16', label: 'THE OLD BARN' },
  { from: 1000, name: 'KITCHEN', skyTop: '#c94f2e', skyBot: '#ff9e5e', hill: '#6b3f22', hillFar: '#8a5a30', ground: '#8f5a34', groundLine: '#5c3312', label: 'THE KITCHEN' },
];

export const OBSTACLE_KINDS = ['hay', 'oven', 'knife', 'fence', 'line'];
