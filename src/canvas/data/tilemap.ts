export const ASSET_MANIFEST: Record<string, string> = {
  roomLayer1: '/assets/Japanese_Home_1_Layer_1_32x32.png',
  roomLayer2: '/assets/Japanese_Home_1_Layer_2_32x32.png',
  character: '/assets/Premade_Character_32x32_01.png',
};

// Pre-rendered room layers are 608×428 at 32px tile scale.
// Centered on 512×512 canvas: crop 48px from each side, 42px padding top/bottom.
export const ROOM_WIDTH = 608;
export const ROOM_HEIGHT = 428;
export const ROOM_OFFSET_X = Math.floor((512 - ROOM_WIDTH) / 2);
export const ROOM_OFFSET_Y = Math.floor((512 - ROOM_HEIGHT) / 2);
