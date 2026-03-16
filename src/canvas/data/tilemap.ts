import { TILE_SIZE, GRID_SIZE } from '../../config.ts';

export const ASSET_MANIFEST: Record<string, string> = {
  floors_sheet: '/assets/Room_Builder_Floors_16x16.png',
  walls_sheet: '/assets/Room_Builder_Walls_16x16.png',
  character: '/assets/Premade_Character_32x32_01.png',
  desk_pc: '/assets/furniture/desk_pc.png',
  pc_off: '/assets/furniture/pc_off.png',
  pc_on_1: '/assets/furniture/pc_on_1.png',
  pc_on_2: '/assets/furniture/pc_on_2.png',
  chair_sitting: '/assets/furniture/chair_sitting.png',
  bed: '/assets/furniture/bed.png',
  bed_blanket: '/assets/furniture/bed_blanket.png',
  bedside_table: '/assets/furniture/bedside_table.png',
  window: '/assets/furniture/window.png',
  bookshelf_tall: '/assets/furniture/bookshelf_tall.png',
  bookshelf_short: '/assets/furniture/bookshelf_short.png',
  standing_lamp: '/assets/furniture/standing_lamp.png',
  table_lamp: '/assets/furniture/table_lamp.png',
  carpet: '/assets/furniture/carpet.png',
  tall_plant: '/assets/furniture/tall_plant.png',
  short_plant: '/assets/furniture/short_plant.png',
  painting: '/assets/furniture/painting.png',
  table: '/assets/furniture/table.png',
};

// Tile layer dimensions — 32×32 grid of 16×16 tiles = 512×512
export const ROOM_COLS = GRID_SIZE;
export const ROOM_ROWS = GRID_SIZE;
export const ROOM_WIDTH = ROOM_COLS * TILE_SIZE;
export const ROOM_HEIGHT = ROOM_ROWS * TILE_SIZE;
