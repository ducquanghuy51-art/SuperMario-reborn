// Multi-Skin High-Definition & Retro Character Renderer for Super Mario 2D Platformer
// Supports 5 playable Mario skins:
// 1. 'classic'   - Super Mario Kinh Điển (Red Shirt, Blue Denim Overalls, 'M' Emblem)
// 2. 'fire'      - Fire Mario Hỏa Cầu (Ivory White Hat/Shirt, Crimson Overalls, Flame Aura)
// 3. 'luigi'     - Luigi Phong Vũ (Emerald Green Hat/Shirt, Deep Navy Overalls, 'L' Emblem)
// 4. 'gold_star' - Star Mario Hoàng Kim (Radiant Gold & Royal Amber Armor, Star Emblem, Sparkle Trail)
// 5. 'retro_nes' - Retro 8-Bit 1985 (Original 1985 Pixel Matrix Art)

export type MarioSkinId = 'classic' | 'fire' | 'luigi' | 'gold_star' | 'retro_nes';

export interface MarioSkinInfo {
  id: MarioSkinId;
  name: string;
  tagline: string;
  badgeColor: string;
  particleColor: string;
  emblemLetter: 'M' | 'L' | '★';
}

export const MARIO_SKINS: MarioSkinInfo[] = [
  {
    id: 'classic',
    name: 'Super Mario Hiện Đại',
    tagline: 'Trang phục đỏ phối quần yếm denim xanh kinh điển với độ chi tiết HD sắc nét',
    badgeColor: '#EF4444',
    particleColor: '#F8FAFC',
    emblemLetter: 'M',
  },
  {
    id: 'fire',
    name: 'Mario Hỏa Cầu (Fire)',
    tagline: 'Giáp trắng ngà phối yếm đỏ rực lửa cùng hiệu ứng tàn lửa lấp lánh khi nhảy',
    badgeColor: '#F97316',
    particleColor: '#FB923C',
    emblemLetter: 'M',
  },
  {
    id: 'luigi',
    name: 'Luigi Lục Bảo',
    tagline: 'Phiên bản người em song sinh với sắc xanh lục bảo và phù hiệu chữ L đặc trưng',
    badgeColor: '#22C55E',
    particleColor: '#86EFAC',
    emblemLetter: 'L',
  },
  {
    id: 'gold_star',
    name: 'Mario Siêu Sao Vàng',
    tagline: 'Phiên bản ánh kim bất khả chiến bại với phù hiệu ngôi sao và hào quang kim tuyến',
    badgeColor: '#EAB308',
    particleColor: '#FDE047',
    emblemLetter: '★',
  },
  {
    id: 'retro_nes',
    name: 'Mario 8-Bit 1985',
    tagline: 'Đồ họa điểm ảnh máy băng 4 nút nguyên bản năm 1985 đầy hoài niệm',
    badgeColor: '#D97706',
    particleColor: '#FDE68A',
    emblemLetter: 'M',
  },
];

interface SkinThemePalette {
  capMain: string;
  capHighlight: string;
  capVisor: string;
  capVisorShadow: string;
  emblemStroke: string;
  emblemLetterColor: string;
  shirtMain: string;
  shirtDark: string;
  overallMain: string;
  overallDark: string;
  overallHighlight: string;
  buttonColor: string;
  gloveMain: string;
  gloveShadow: string;
  bootMain: string;
  bootDark: string;
  bootHighlight: string;
  hairColor: string;
  eyeIris: string;
  auraColor?: string;
}

const SKIN_PALETTES: Record<Exclude<MarioSkinId, 'retro_nes'>, SkinThemePalette> = {
  classic: {
    capMain: '#EF4444',
    capHighlight: '#F87171',
    capVisor: '#DC2626',
    capVisorShadow: '#991B1B',
    emblemStroke: '#991B1B',
    emblemLetterColor: '#DC2626',
    shirtMain: '#EF4444',
    shirtDark: '#B91C1C',
    overallMain: '#2563EB',
    overallDark: '#1E40AF',
    overallHighlight: '#60A5FA',
    buttonColor: '#FDE047',
    gloveMain: '#FFFFFF',
    gloveShadow: '#CBD5E1',
    bootMain: '#9A3412',
    bootDark: '#78350F',
    bootHighlight: '#EA580C',
    hairColor: '#5C240E',
    eyeIris: '#0284C7',
  },
  fire: {
    capMain: '#FFFBEB',
    capHighlight: '#FFFFFF',
    capVisor: '#EA580C',
    capVisorShadow: '#9A3412',
    emblemStroke: '#C2410C',
    emblemLetterColor: '#DC2626',
    shirtMain: '#FFFBEB',
    shirtDark: '#FDE68A',
    overallMain: '#DC2626',
    overallDark: '#991B1B',
    overallHighlight: '#F87171',
    buttonColor: '#FDE047',
    gloveMain: '#FFFFFF',
    gloveShadow: '#FED7AA',
    bootMain: '#9A3412',
    bootDark: '#7C2D12',
    bootHighlight: '#F97316',
    hairColor: '#5C240E',
    eyeIris: '#EA580C',
    auraColor: 'rgba(251, 146, 60, 0.32)',
  },
  luigi: {
    capMain: '#16A34A',
    capHighlight: '#4ADE80',
    capVisor: '#15803D',
    capVisorShadow: '#14532D',
    emblemStroke: '#14532D',
    emblemLetterColor: '#16A34A',
    shirtMain: '#16A34A',
    shirtDark: '#15803D',
    overallMain: '#1E3A8A',
    overallDark: '#172554',
    overallHighlight: '#3B82F6',
    buttonColor: '#FACC15',
    gloveMain: '#FFFFFF',
    gloveShadow: '#CBD5E1',
    bootMain: '#78350F',
    bootDark: '#451A03',
    bootHighlight: '#B45309',
    hairColor: '#451A03',
    eyeIris: '#0284C7',
  },
  gold_star: {
    capMain: '#FACC15',
    capHighlight: '#FEF08A',
    capVisor: '#EAB308',
    capVisorShadow: '#A16207',
    emblemStroke: '#A16207',
    emblemLetterColor: '#CA8A04',
    shirtMain: '#FDE047',
    shirtDark: '#EAB308',
    overallMain: '#1E293B',
    overallDark: '#0F172A',
    overallHighlight: '#475569',
    buttonColor: '#38BDF8',
    gloveMain: '#FEF9C3',
    gloveShadow: '#FDE047',
    bootMain: '#CA8A04',
    bootDark: '#854D0E',
    bootHighlight: '#FACC15',
    hairColor: '#713F12',
    eyeIris: '#0284C7',
    auraColor: 'rgba(250, 204, 21, 0.35)',
  },
};

// ============================================================================
// RETRO 1985 8-BIT PIXEL GRIDS (For 'retro_nes' skin)
// ============================================================================
const RETRO_NES_PALETTE: Record<string, string> = {
  R: '#D82800', // Authentic NES Red
  S: '#FC9838', // Authentic NES Golden Orange Skin
  B: '#887000', // Authentic NES Olive-Brown Hair/Overalls/Boots
};

const RETRO_IDLE: string[] = [
  '...RRRRR....',
  '..RRRRRRRRR.',
  '..BBBSSBS...',
  '.BSBSSSBSB..',
  '.BSBBSSSSBB.',
  '.BBSSSSBBBB.',
  '...SSSSSS...',
  '..BBROORBB..',
  '.BBBROORBBB.',
  '.BBBBROORBBB',
  '.SSRRRRRRSS.',
  '.SSRRRRRRSS.',
  '.SSRRRRRRSS.',
  '...RR..RR...',
  '..BBB..BBB..',
  '.BBBB..BBBB.',
];

const RETRO_RUN_1: string[] = [
  '...RRRRR....',
  '..RRRRRRRRR.',
  '..BBBSSBS...',
  '.BSBSSSBSB..',
  '.BSBBSSSSBB.',
  '.BBSSSSBBBB.',
  '...SSSSSS...',
  '..BBBBBRR...',
  '.SSBBRRSRB..',
  '.SSBRRRRRR..',
  '...RRRRRRR..',
  '..RRRR.RRR..',
  '.BBB....BBB.',
  '.BBBB...BBB.',
  '............',
  '............',
];

const RETRO_RUN_2: string[] = [
  '............',
  '...RRRRR....',
  '..RRRRRRRRR.',
  '..BBBSSBS...',
  '.BSBSSSBSB..',
  '.BSBBSSSSBB.',
  '.BBSSSSBBBB.',
  '...SSSSSS...',
  '..BBRRRRBB..',
  '.SSRRSRRRSS.',
  '.SSRRRRRRSS.',
  '...RRRRRR...',
  '..BBB..BBB..',
  '..BBBB.BBBB.',
  '............',
  '............',
];

const RETRO_JUMP: string[] = [
  '...RRRRR..SS',
  '..RRRRRRRRSS',
  '..BBBSSBS.BB',
  '.BSBSSSBSBBB',
  '.BSBBSSSSBBB',
  '.BBSSSSBBBB.',
  '...SSSSSS...',
  '..BBRRRRBB..',
  '.BBBRSRRRBB.',
  '.SSRRRRRR...',
  '.SSRRRRRRR..',
  '...RRR..BBB.',
  '..BBB...BBB.',
  '.BBBB.......',
  '............',
  '............',
];

function drawPixelMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  palette: Record<string, string>,
  x: number,
  y: number,
  width: number,
  height: number,
  flipX: boolean = false
) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const pxW = width / cols;
  const pxH = height / rows;

  ctx.save();
  if (flipX) {
    ctx.translate(x + width, y);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(x, y);
  }

  for (let r = 0; r < rows; r++) {
    const rowStr = matrix[r];
    for (let c = 0; c < cols; c++) {
      const ch = rowStr[c];
      if (ch !== '.' && palette[ch]) {
        ctx.fillStyle = palette[ch];
        ctx.fillRect(
          Math.floor(c * pxW),
          Math.floor(r * pxH),
          Math.ceil(pxW),
          Math.ceil(pxH)
        );
      }
    }
  }
  ctx.restore();
}

export function drawMarioSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  facing: 'left' | 'right',
  isGrounded: boolean,
  vx: number,
  animTick: number,
  isDead: boolean = false,
  vy: number = 0,
  skinId: MarioSkinId = 'classic'
) {
  // Handle Retro 8-Bit 1985 Skin
  if (skinId === 'retro_nes') {
    let matrix = RETRO_IDLE;
    if (!isGrounded) {
      matrix = RETRO_JUMP;
    } else if (Math.abs(vx) > 0.25) {
      const frame = Math.floor(animTick / 4) % 3;
      matrix = frame === 0 ? RETRO_RUN_1 : frame === 1 ? RETRO_RUN_2 : RETRO_IDLE;
    }
    drawPixelMatrix(ctx, matrix, RETRO_NES_PALETTE, x, y, width, height, facing === 'left');
    return;
  }

  const theme = SKIN_PALETTES[skinId] || SKIN_PALETTES.classic;

  ctx.save();

  if (facing === 'left') {
    ctx.translate(x + width, y);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(x, y);
  }

  const scaleX = width / 36;
  const scaleY = height / 50;
  ctx.scale(scaleX, scaleY);

  // Subtle glowing aura for Fire Mario & Gold Star Mario
  if (theme.auraColor && !isDead) {
    const pulse = 22 + Math.sin(animTick * 0.2) * 3;
    ctx.fillStyle = theme.auraColor;
    ctx.beginPath();
    ctx.arc(18, 26, pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  const speed = Math.abs(vx);
  const isRunning = isGrounded && speed > 0.25;
  const runCycle = isRunning ? animTick * 0.28 : 0;
  const idleBob = isGrounded && !isRunning ? Math.sin(animTick * 0.08) * 1.1 : 0;
  const bodyLean = isRunning ? Math.min(4, speed * 0.65) : 0;

  const drawOutlinedRoundRect = (
    rx: number,
    ry: number,
    rw: number,
    rh: number,
    radius: number,
    fill: string,
    stroke: string = '#1C1008',
    lineWidth: number = 1.6
  ) => {
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lineWidth > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  };

  // =========================================================================
  // 1. SHOCKED / DEATH POSE
  // =========================================================================
  if (isDead) {
    drawOutlinedRoundRect(5, 36, 10, 11, 4, theme.overallDark);
    drawOutlinedRoundRect(21, 36, 10, 11, 4, theme.overallDark);
    drawOutlinedRoundRect(3, 42, 11, 7, 3, theme.bootDark);
    drawOutlinedRoundRect(22, 42, 11, 7, 3, theme.bootDark);
    drawOutlinedRoundRect(8, 22, 20, 17, 6, theme.shirtMain);
    drawOutlinedRoundRect(10, 26, 16, 13, 5, theme.overallMain);
    ctx.fillStyle = theme.buttonColor;
    ctx.beginPath();
    ctx.arc(13, 30, 2.2, 0, Math.PI * 2);
    ctx.arc(23, 30, 2.2, 0, Math.PI * 2);
    ctx.fill();
    drawOutlinedRoundRect(1, 16, 7, 7, 3.5, theme.gloveMain);
    drawOutlinedRoundRect(28, 16, 7, 7, 3.5, theme.gloveMain);
    drawOutlinedRoundRect(8, 7, 20, 17, 7, '#FDBA74');
    ctx.strokeStyle = '#1C1008';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(13, 12);
    ctx.lineTo(17, 16);
    ctx.moveTo(17, 12);
    ctx.lineTo(13, 16);
    ctx.moveTo(21, 12);
    ctx.lineTo(25, 16);
    ctx.moveTo(25, 12);
    ctx.lineTo(21, 16);
    ctx.stroke();
    drawOutlinedRoundRect(11, 18, 15, 4.5, 2, theme.hairColor);
    drawOutlinedRoundRect(6, 1, 24, 9, 4.5, theme.capMain);
    ctx.restore();
    return;
  }

  let leftLegOffsetX = 0;
  let leftLegOffsetY = 0;
  let rightLegOffsetX = 0;
  let rightLegOffsetY = 0;
  let backArmX = 0;
  let backArmY = 0;
  let frontArmX = 0;
  let frontArmY = 0;

  if (!isGrounded) {
    if (vy < 0) {
      leftLegOffsetX = -4.5;
      leftLegOffsetY = -2;
      rightLegOffsetX = 5;
      rightLegOffsetY = -4.5;
      backArmX = -6;
      backArmY = 2;
      frontArmX = 6;
      frontArmY = -11;
    } else {
      leftLegOffsetX = -3;
      leftLegOffsetY = 0;
      rightLegOffsetX = 3.5;
      rightLegOffsetY = -2;
      backArmX = -6;
      backArmY = -4;
      frontArmX = 6;
      frontArmY = -4;
    }
  } else if (isRunning) {
    const stride = Math.sin(runCycle);
    const liftL = Math.max(0, -Math.cos(runCycle)) * 3.5;
    const liftR = Math.max(0, Math.cos(runCycle)) * 3.5;
    leftLegOffsetX = stride * 6.5;
    leftLegOffsetY = -liftL;
    rightLegOffsetX = -stride * 6.5;
    rightLegOffsetY = -liftR;

    backArmX = -stride * 6.5;
    backArmY = -Math.abs(stride) * 2;
    frontArmX = stride * 6.5;
    frontArmY = -Math.abs(stride) * 2.5;
  }

  ctx.translate(bodyLean * 0.4, idleBob);

  // 2. BACK ARM & GLOVE
  ctx.save();
  ctx.translate(12 + backArmX, 25 + backArmY);
  drawOutlinedRoundRect(-4, -2, 8, 9, 3.5, theme.shirtDark);
  drawOutlinedRoundRect(-5, 4, 9, 8, 4, theme.gloveMain);
  ctx.fillStyle = theme.gloveShadow;
  ctx.fillRect(-3, 9, 5, 2);
  ctx.restore();

  // 3. BACK LEG & BOOT
  ctx.save();
  ctx.translate(14 + leftLegOffsetX, 35 + leftLegOffsetY);
  drawOutlinedRoundRect(-4.5, 0, 9, 9, 3, theme.overallDark);
  drawOutlinedRoundRect(-5, 6.5, 12.5, 7.5, 3.2, theme.bootDark);
  ctx.fillStyle = theme.bootMain;
  ctx.fillRect(-1, 8, 6, 2.5);
  ctx.fillStyle = '#271206';
  ctx.fillRect(-4.5, 12, 11.5, 2);
  ctx.restore();

  // 4. FRONT LEG & BOOT
  ctx.save();
  ctx.translate(19 + rightLegOffsetX, 35 + rightLegOffsetY);
  drawOutlinedRoundRect(-4.5, 0, 9.5, 9, 3, theme.overallMain);
  drawOutlinedRoundRect(-4.5, 6.5, 13, 7.5, 3.2, theme.bootMain);
  ctx.fillStyle = theme.bootHighlight;
  ctx.fillRect(0, 8, 6.5, 2.5);
  ctx.fillStyle = '#271206';
  ctx.fillRect(-4, 12, 12, 2);
  ctx.restore();

  // 5. TORSO: SHIRT & OVERALLS WITH BUTTONS
  drawOutlinedRoundRect(8.5, 21.5, 18.5, 15, 6, theme.shirtMain);
  ctx.fillStyle = theme.shirtDark;
  ctx.fillRect(10, 23, 6, 11);

  drawOutlinedRoundRect(10, 26, 16.5, 12.5, 5.5, theme.overallMain);
  drawOutlinedRoundRect(11.5, 21, 4.5, 8, 2, theme.overallMain);
  drawOutlinedRoundRect(20, 21, 4.5, 8, 2, theme.overallMain);

  ctx.fillStyle = theme.overallHighlight;
  ctx.fillRect(15, 27.5, 8, 3);
  ctx.fillStyle = theme.overallDark;
  ctx.fillRect(11, 34, 14.5, 3.5);

  ctx.fillStyle = '#1C1008';
  ctx.beginPath();
  ctx.arc(14, 29, 2.6, 0, Math.PI * 2);
  ctx.arc(22.5, 29, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.buttonColor;
  ctx.beginPath();
  ctx.arc(14, 29, 1.9, 0, Math.PI * 2);
  ctx.arc(22.5, 29, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // 6. HEAD, FACE, EYES, NOSE & MUSTACHE
  ctx.save();
  ctx.translate(0, -idleBob * 0.3);

  drawOutlinedRoundRect(7, 10, 8, 11, 4, theme.hairColor);
  drawOutlinedRoundRect(9.5, 7, 18.5, 16, 6.5, '#FDBA74');
  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.arc(14, 17, 4, 0, Math.PI * 2);
  ctx.fill();

  drawOutlinedRoundRect(7.5, 12.5, 5, 6.5, 2.5, '#FDBA74');
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(9.2, 14.2, 1.8, 3);

  ctx.fillStyle = theme.hairColor;
  ctx.fillRect(12.2, 11.5, 2.6, 5.5);

  const isBlinking = animTick % 150 > 145;
  if (isBlinking) {
    ctx.strokeStyle = '#1C1008';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(18.5, 13.5);
    ctx.lineTo(24.5, 13.5);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(20.5, 13.2, 2.6, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1C1008';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.fillStyle = theme.eyeIris;
    ctx.beginPath();
    ctx.ellipse(21.2, 13.4, 1.7, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(21.5, 13.4, 1.0, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(20.2, 11.4, 1.4, 1.4);
  }

  ctx.fillStyle = theme.hairColor;
  ctx.fillRect(18.5, 8.8, 4.8, 1.6);

  drawOutlinedRoundRect(17.5, 16.5, 12.5, 4.5, 2.2, theme.hairColor);
  ctx.fillStyle = '#78350F';
  ctx.fillRect(19, 17.2, 9, 1.4);

  drawOutlinedRoundRect(23.5, 11.8, 8.5, 6.5, 3.2, '#FDBA74');
  ctx.fillStyle = '#FFEDD5';
  ctx.beginPath();
  ctx.ellipse(28.5, 13.6, 2, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // 7. CAP WITH EMBLEM ('M', 'L', OR '★')
  drawOutlinedRoundRect(7.5, 1.5, 21.5, 9.5, 5, theme.capMain);
  ctx.fillStyle = theme.capHighlight;
  ctx.beginPath();
  ctx.roundRect(10, 2.5, 14, 3.5, 2);
  ctx.fill();

  // White circular emblem badge on front of cap
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(24.5, 5.8, 3.8, 3.2, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = theme.emblemStroke;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Draw emblem symbol inside badge
  ctx.strokeStyle = theme.emblemLetterColor;
  ctx.fillStyle = theme.emblemLetterColor;
  ctx.lineWidth = 1.3;
  if (skinId === 'luigi') {
    // 'L' emblem for Luigi
    ctx.beginPath();
    ctx.moveTo(23.4, 4.1);
    ctx.lineTo(23.4, 7.2);
    ctx.lineTo(26.0, 7.2);
    ctx.stroke();
  } else if (skinId === 'gold_star') {
    // Star emblem for Gold Star Mario
    ctx.beginPath();
    ctx.arc(24.5, 5.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 'M' emblem for Classic & Fire Mario
    ctx.beginPath();
    ctx.moveTo(22.5, 7.2);
    ctx.lineTo(23.3, 4.4);
    ctx.lineTo(24.5, 6.2);
    ctx.lineTo(25.7, 4.4);
    ctx.lineTo(26.5, 7.2);
    ctx.stroke();
  }

  // Forward Cap Visor / Brim
  drawOutlinedRoundRect(15.5, 7.2, 17.5, 3.8, 1.9, theme.capVisor);
  ctx.fillStyle = theme.capVisorShadow;
  ctx.fillRect(17, 9.4, 14.5, 1.2);

  ctx.restore();

  // 8. FRONT ARM & GLOVE
  ctx.save();
  ctx.translate(16 + frontArmX, 25 + frontArmY);
  drawOutlinedRoundRect(-4, -3, 8.5, 9.5, 3.8, theme.shirtMain);
  drawOutlinedRoundRect(-5, 3.5, 10, 8.5, 4.2, theme.gloveMain);
  ctx.fillStyle = theme.gloveShadow;
  ctx.fillRect(-3.5, 4.2, 7, 1.5);
  ctx.fillRect(-2, 9.5, 5.5, 1.8);
  ctx.restore();

  ctx.restore();
}

export function drawGoombaSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  state: 'walking' | 'squashed',
  animTick: number
) {
  ctx.save();
  ctx.translate(x, y);

  const scaleX = width / 32;
  const scaleY = height / 32;
  ctx.scale(scaleX, scaleY);

  if (state === 'squashed') {
    ctx.fillStyle = '#9A3412';
    ctx.strokeStyle = '#1C1008';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(2, 18, 28, 10, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(8, 21, 5, 3);
    ctx.fillRect(19, 21, 5, 3);
    ctx.fillStyle = '#1C1008';
    ctx.fillRect(6, 28, 7, 3);
    ctx.fillRect(19, 28, 7, 3);
    ctx.restore();
    return;
  }

  const walkCycle = Math.sin(animTick * 0.22);
  const waddleTilt = walkCycle * 0.05;
  ctx.translate(16, 16);
  ctx.rotate(waddleTilt);
  ctx.translate(-16, -16);

  const leftFootY = walkCycle > 0 ? 25 : 27;
  const rightFootY = walkCycle > 0 ? 27 : 25;

  ctx.fillStyle = '#271206';
  ctx.strokeStyle = '#0F0702';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.roundRect(4, leftFootY, 9, 6, 3);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(19, rightFootY, 9, 6, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.roundRect(9, 19, 14, 9, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.moveTo(16, 2);
  ctx.bezierCurveTo(27, 2, 31, 12, 30, 19);
  ctx.quadraticCurveTo(16, 22, 2, 19);
  ctx.bezierCurveTo(1, 12, 5, 2, 16, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.ellipse(12, 7.5, 6, 3, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(11, 14, 3, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(21, 14, 3, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1C1008';
  ctx.beginPath();
  ctx.ellipse(11.5, 14.5, 1.5, 2.6, 0, 0, Math.PI * 2);
  ctx.ellipse(20.5, 14.5, 1.5, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1C1008';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(6.5, 9.5);
  ctx.lineTo(14.5, 12.5);
  ctx.moveTo(25.5, 9.5);
  ctx.lineTo(17.5, 12.5);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(8, 19);
  ctx.lineTo(10, 16.5);
  ctx.lineTo(11.5, 19);
  ctx.moveTo(20.5, 19);
  ctx.lineTo(22, 16.5);
  ctx.lineTo(24, 19);
  ctx.fill();

  ctx.restore();
}

export function drawWarpPipe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
) {
  ctx.save();
  ctx.translate(x, y);

  const lipH = 26;
  const bodyX = 4;
  const bodyW = width - 8;

  ctx.fillStyle = '#00A800';
  ctx.fillRect(bodyX, lipH, bodyW, height - lipH);

  ctx.fillStyle = '#80D010';
  ctx.fillRect(bodyX + 6, lipH, 10, height - lipH);
  ctx.fillRect(bodyX + 20, lipH, 4, height - lipH);

  ctx.fillStyle = '#005800';
  ctx.fillRect(bodyX + bodyW - 12, lipH, 8, height - lipH);

  ctx.strokeStyle = '#002400';
  ctx.lineWidth = 2;
  ctx.strokeRect(bodyX + 1, lipH, bodyW - 2, height - lipH - 1);

  ctx.fillStyle = '#00A800';
  ctx.fillRect(0, 0, width, lipH);

  ctx.fillStyle = '#B8F818';
  ctx.fillRect(8, 2, 10, lipH - 4);
  ctx.fillRect(22, 2, 4, lipH - 4);

  ctx.fillStyle = '#005800';
  ctx.fillRect(width - 14, 2, 10, lipH - 4);

  ctx.strokeStyle = '#002400';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, lipH - 2);

  ctx.restore();
}

const PIXEL_QUESTION_MARK: string[] = [
  '.YYYYY.',
  'YY...YY',
  '.....YY',
  '...YYY.',
  '...YY..',
  '.......',
  '...YY..',
];

export function drawBlockTile(
  ctx: CanvasRenderingContext2D,
  type: 'ground' | 'brick' | 'question' | 'empty' | 'gold_block' | 'stair',
  x: number,
  y: number,
  size: number,
  animTick: number,
  isTopGroundRow: boolean = false,
  groundFillColor: string = '#C84C0C',
  groundTopRimColor: string = '#FCBCB0',
  brickFillColor: string = '#B83808'
) {
  ctx.save();
  ctx.translate(x, y);

  if (type === 'ground') {
    ctx.fillStyle = groundFillColor;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(2, 2, size - 6, 3);
    ctx.fillRect(2, 2, 3, size - 6);

    if (isTopGroundRow) {
      ctx.fillStyle = groundTopRimColor;
      ctx.fillRect(0, 0, size, 4);
    }

    ctx.fillStyle = 'rgba(15, 7, 2, 0.72)';
    ctx.fillRect(0, size - 2, size, 2);
    ctx.fillRect(size - 2, 0, 2, size);
    ctx.fillRect(0, Math.floor(size * 0.5), size, 2);
    ctx.fillRect(Math.floor(size * 0.62), 0, 2, Math.floor(size * 0.5));
    ctx.fillRect(Math.floor(size * 0.34), Math.floor(size * 0.5), 2, Math.floor(size * 0.5));
  } else if (type === 'brick') {
    ctx.fillStyle = brickFillColor;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(0, 0, size, 2);

    ctx.fillStyle = '#180600';
    const rowH = Math.floor(size / 4);
    for (let r = 1; r <= 4; r++) {
      ctx.fillRect(0, r * rowH - 2, size, 2);
    }
    ctx.fillRect(Math.floor(size * 0.5), 0, 2, rowH);
    ctx.fillRect(Math.floor(size * 0.25), rowH, 2, rowH);
    ctx.fillRect(Math.floor(size * 0.75), rowH, 2, rowH);
    ctx.fillRect(Math.floor(size * 0.5), rowH * 2, 2, rowH);
    ctx.fillRect(Math.floor(size * 0.25), rowH * 3, 2, rowH);
    ctx.fillRect(Math.floor(size * 0.75), rowH * 3, 2, rowH);
  } else if (type === 'stair') {
    ctx.fillStyle = groundFillColor;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.fillRect(0, 0, size - 2, 4);
    ctx.fillRect(0, 0, 4, size - 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(2, size - 4, size - 2, 4);
    ctx.fillRect(size - 4, 2, 4, size - 2);
    ctx.strokeStyle = '#180600';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);
  } else if (type === 'question') {
    const pulse = Math.floor(animTick / 10) % 4;
    ctx.fillStyle = pulse === 0 ? '#F8B800' : pulse === 1 ? '#FCA044' : pulse === 2 ? '#E47800' : '#FCA044';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#FFF4C8';
    ctx.fillRect(0, 0, size, 3);
    ctx.fillRect(0, 0, 3, size);
    ctx.fillStyle = '#582000';
    ctx.fillRect(0, size - 3, size, 3);
    ctx.fillRect(size - 3, 0, 3, size);

    ctx.fillStyle = '#401400';
    ctx.fillRect(3, 3, 3, 3);
    ctx.fillRect(size - 6, 3, 3, 3);
    ctx.fillRect(3, size - 6, 3, 3);
    ctx.fillRect(size - 6, size - 6, 3, 3);

    drawPixelMatrix(ctx, PIXEL_QUESTION_MARK, { Y: '#401400' }, 10, 9, 14, 16);
    drawPixelMatrix(ctx, PIXEL_QUESTION_MARK, { Y: '#FFFBEB' }, 8, 7, 14, 16);
  } else if (type === 'empty') {
    ctx.fillStyle = '#885818';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#381800';
    ctx.fillRect(0, 0, size, 2);
    ctx.fillRect(0, 0, 2, size);
    ctx.fillRect(0, size - 2, size, 2);
    ctx.fillRect(size - 2, 0, 2, size);

    ctx.fillRect(4, 4, 3, 3);
    ctx.fillRect(size - 7, 4, 3, 3);
    ctx.fillRect(4, size - 7, 3, 3);
    ctx.fillRect(size - 7, size - 7, 3, 3);
  } else if (type === 'gold_block') {
    const glow = Math.sin(animTick * 0.14) * 0.5 + 0.5;
    ctx.fillStyle = glow > 0.5 ? '#FFD700' : '#F59E0B';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(2, 2, size - 4, 4);
    ctx.fillRect(2, 2, 4, size - 4);

    ctx.fillStyle = '#92400E';
    ctx.fillRect(0, size - 3, size, 3);
    ctx.fillRect(size - 3, 0, 3, size);

    const STAR: string[] = [
      '...Y...',
      '..YYY..',
      'YYYYYYY',
      '.YYYYY.',
      '..YYY..',
      '.YY.YY.',
      'YY...YY',
    ];
    drawPixelMatrix(ctx, STAR, { Y: '#78350F' }, 9, 9, 14, 14);
    drawPixelMatrix(ctx, STAR, { Y: '#FFFBEB' }, 8, 8, 14, 14);
  }

  ctx.restore();
}

export function drawCoinSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  animTick: number
) {
  const phase = Math.floor(animTick / 7) % 4;
  const widths = [0.68, 0.44, 0.2, 0.44];
  const w = Math.floor(size * widths[phase]);
  const h = Math.floor(size * 0.82);
  const cx = Math.floor(x + size / 2);
  const cy = Math.floor(y + size / 2);

  ctx.save();
  ctx.fillStyle = '#78350F';
  ctx.fillRect(cx - w / 2 - 1, cy - h / 2 - 1, w + 2, h + 2);

  ctx.fillStyle = '#F8B800';
  ctx.fillRect(cx - w / 2, cy - h / 2, w, h);

  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(cx - w / 2, cy - h / 2, Math.max(2, Math.floor(w * 0.32)), h);

  if (w > 6) {
    ctx.fillStyle = '#B45309';
    ctx.fillRect(cx - 1, cy - Math.floor(h * 0.28), 2, Math.floor(h * 0.56));
  }
  ctx.restore();
}

export function drawGoalFlagpole(
  ctx: CanvasRenderingContext2D,
  poleX: number,
  groundY: number,
  poleHeight: number,
  flagProgress: number,
  animTick: number
) {
  ctx.save();

  const topY = groundY - poleHeight;

  drawBlockTile(ctx, 'stair', poleX - 16, groundY - 32, 32, animTick);
  drawBlockTile(ctx, 'gold_block', poleX + 44, groundY - 96, 32, animTick);

  ctx.fillStyle = '#005800';
  ctx.fillRect(poleX - 4, topY, 8, poleHeight - 32);
  ctx.fillStyle = '#70D010';
  ctx.fillRect(poleX - 3, topY, 6, poleHeight - 32);
  ctx.fillStyle = '#B8F818';
  ctx.fillRect(poleX - 3, topY, 2, poleHeight - 32);

  ctx.fillStyle = '#78350F';
  ctx.fillRect(poleX - 9, topY - 9, 18, 18);
  ctx.fillStyle = '#F8B800';
  ctx.fillRect(poleX - 7, topY - 7, 14, 14);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(poleX - 5, topY - 5, 5, 5);

  const flagTravel = poleHeight - 85;
  const flagY = Math.floor(topY + 10 + flagProgress * flagTravel);
  const wave = Math.round(Math.sin(animTick * 0.16) * 2);

  ctx.fillStyle = '#E52521';
  ctx.beginPath();
  ctx.moveTo(poleX - 2, flagY);
  ctx.lineTo(poleX - 48, flagY + 16 + wave);
  ctx.lineTo(poleX - 2, flagY + 32);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(poleX - 26, flagY + 13 + wave, 6, 6);

  const castleX = poleX + 96;
  const castleW = 112;
  const castleH = 116;
  const castleY = groundY - castleH;

  ctx.fillStyle = '#B83808';
  ctx.fillRect(castleX, castleY + 32, castleW, castleH - 32);
  ctx.fillRect(castleX + 20, castleY, castleW - 40, 36);

  ctx.fillStyle = '#501800';
  for (let y = castleY + 44; y < groundY; y += 16) {
    ctx.fillRect(castleX, y, castleW, 2);
  }

  ctx.fillStyle = '#B83808';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(castleX + i * 24, castleY + 22, 16, 12);
  }
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(castleX + 20 + i * 28, castleY - 10, 16, 12);
  }

  ctx.fillStyle = '#180800';
  ctx.fillRect(castleX + castleW / 2 - 16, groundY - 42, 32, 42);
  ctx.fillRect(castleX + castleW / 2 - 12, groundY - 48, 24, 8);

  ctx.fillRect(castleX + 34, castleY + 12, 10, 18);
  ctx.fillRect(castleX + castleW - 44, castleY + 12, 10, 18);

  ctx.restore();
}
