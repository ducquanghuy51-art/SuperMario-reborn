// 6 Evocative, Story-Driven Levels for Super Mario 2D Platformer
// Each level has a meaningful Vietnamese title, distinct atmospheric biome theme,
// custom terrain palette, and handcrafted platforming challenges.

export const TILE_SIZE = 32;
export const CANVAS_WIDTH = 896; // 28 tiles wide viewport
export const CANVAS_HEIGHT = 448; // 14 tiles tall viewport
export const GROUND_ROW = 12; // Rows 12 and 13 are ground (y = 384 to 448)

export type BlockType = 'ground' | 'brick' | 'question' | 'empty' | 'gold_block' | 'stair';

export type LevelBiome =
  | 'meadow'
  | 'canyon'
  | 'cavern'
  | 'night_forest'
  | 'snow_peak'
  | 'sunset_citadel';

export interface BlockData {
  id: string;
  col: number;
  row: number;
  type: BlockType;
  hasCoin?: boolean;
}

export interface PipeData {
  id: string;
  col: number;
  heightTiles: number;
}

export interface GoombaSpawn {
  id: string;
  col: number;
  row: number;
  dir: -1 | 1;
}

export interface CoinSpawn {
  id: string;
  col: number;
  row: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  shortName: string;
  chapterTitle: string;
  difficultyLabel: string;
  subtitle: string;
  biome: LevelBiome;
  skyTopColor: string;
  skyBottomColor: string;
  groundFillColor: string;
  groundTopRimColor: string;
  brickFillColor: string;
  hillColor: string;
  totalCols: number;
  pitCols: [number, number][];
  pipes: PipeData[];
  blocks: BlockData[];
  goombas: GoombaSpawn[];
  coins: CoinSpawn[];
  goalCol: number;
}

function buildRangeBlocks(
  startCol: number,
  endCol: number,
  row: number,
  type: BlockType,
  prefix: string
): BlockData[] {
  const list: BlockData[] = [];
  for (let c = startCol; c <= endCol; c++) {
    list.push({
      id: `${prefix}_${c}_${row}`,
      col: c,
      row,
      type,
      hasCoin: type === 'question',
    });
  }
  return list;
}

function buildStairs(
  startCol: number,
  height: number,
  ascending: boolean,
  prefix: string
): BlockData[] {
  const list: BlockData[] = [];
  for (let step = 0; step < height; step++) {
    const col = startCol + step;
    const colHeight = ascending ? step + 1 : height - step;
    for (let h = 0; h < colHeight; h++) {
      const row = GROUND_ROW - 1 - h;
      list.push({
        id: `${prefix}_stair_${col}_${row}`,
        col,
        row,
        type: 'stair',
      });
    }
  }
  return list;
}

export const LEVELS: LevelConfig[] = [
  // =========================================================================
  // 1. BÌNH MINH THẢO NGUYÊN (Meadow of Dawn)
  // =========================================================================
  {
    id: 1,
    name: 'Bình Minh Thảo Nguyên',
    shortName: 'Bình Minh Thảo Nguyên',
    chapterTitle: 'Chương I · Khởi Hành',
    difficultyLabel: 'Khởi đầu êm dịu',
    subtitle: 'Nắng sớm trải dài trên cánh đồng cỏ xanh, nơi Mario bắt đầu cuộc phiêu lưu đầu tiên',
    biome: 'meadow',
    skyTopColor: '#3B82F6',
    skyBottomColor: '#93C5FD',
    groundFillColor: '#C84C0C',
    groundTopRimColor: '#4ADE80',
    brickFillColor: '#B83808',
    hillColor: '#16A34A',
    totalCols: 98,
    pitCols: [
      [25, 27],
      [48, 51],
      [69, 71],
    ],
    pipes: [
      { id: 'p1_1', col: 18, heightTiles: 2 },
      { id: 'p1_2', col: 38, heightTiles: 3 },
      { id: 'p1_3', col: 44, heightTiles: 2 },
    ],
    blocks: [
      { id: 'w1_q0', col: 8, row: 8, type: 'question', hasCoin: true },
      { id: 'w1_b1', col: 11, row: 8, type: 'brick' },
      { id: 'w1_q1', col: 12, row: 8, type: 'question', hasCoin: true },
      { id: 'w1_b2', col: 13, row: 8, type: 'brick' },
      { id: 'w1_q2', col: 14, row: 8, type: 'question', hasCoin: true },
      { id: 'w1_b3', col: 15, row: 8, type: 'brick' },
      { id: 'w1_q3', col: 13, row: 4, type: 'question', hasCoin: true },

      ...buildStairs(22, 3, true, 'w1_s1'),

      ...buildRangeBlocks(30, 33, 8, 'brick', 'w1_plat1'),
      { id: 'w1_q4', col: 31, row: 8, type: 'question', hasCoin: true },
      { id: 'w1_q5', col: 32, row: 8, type: 'question', hasCoin: true },
      ...buildRangeBlocks(34, 36, 4, 'brick', 'w1_plat2'),

      ...buildRangeBlocks(48, 51, 7, 'brick', 'w1_bridge'),
      { id: 'w1_q6', col: 49, row: 3, type: 'question', hasCoin: true },
      { id: 'w1_q7', col: 50, row: 3, type: 'question', hasCoin: true },

      ...buildStairs(55, 3, true, 'w1_s2'),
      ...buildStairs(59, 3, false, 'w1_s3'),
      ...buildRangeBlocks(63, 67, 8, 'brick', 'w1_mid'),
      { id: 'w1_q8', col: 65, row: 4, type: 'question', hasCoin: true },

      ...buildStairs(75, 6, true, 'w1_final_stairs'),
    ],
    goombas: [
      { id: 'g1_1', col: 14, row: 11, dir: -1 },
      { id: 'g1_2', col: 33, row: 11, dir: -1 },
      { id: 'g1_3', col: 41, row: 11, dir: 1 },
      { id: 'g1_4', col: 43, row: 11, dir: -1 },
      { id: 'g1_5', col: 63, row: 11, dir: -1 },
      { id: 'g1_6', col: 66, row: 11, dir: -1 },
    ],
    coins: [
      { id: 'c1_1', col: 25, row: 6 },
      { id: 'c1_2', col: 26, row: 5 },
      { id: 'c1_3', col: 27, row: 6 },
      { id: 'c1_4', col: 34, row: 2 },
      { id: 'c1_5', col: 35, row: 2 },
      { id: 'c1_6', col: 48, row: 5 },
      { id: 'c1_7', col: 51, row: 5 },
      { id: 'c1_8', col: 70, row: 7 },
    ],
    goalCol: 86,
  },

  // =========================================================================
  // 2. THUNG LŨNG GIÓ LỐC (Wind-Swept Canyon)
  // =========================================================================
  {
    id: 2,
    name: 'Thung Lũng Gió Lốc',
    shortName: 'Thung Lũng Gió Lốc',
    chapterTitle: 'Chương II · Hẻm Núi Cheo Leo',
    difficultyLabel: 'Thử thách nhịp nhảy',
    subtitle: 'Những nhịp cầu đá treo lơ lửng giữa hẻm vực đá đỏ và đàn Goomba tuần tra hai tầng',
    biome: 'canyon',
    skyTopColor: '#0284C7',
    skyBottomColor: '#BAE6FD',
    groundFillColor: '#9A3412',
    groundTopRimColor: '#FDBA74',
    brickFillColor: '#7C2D12',
    hillColor: '#D97706',
    totalCols: 106,
    pitCols: [
      [16, 19],
      [30, 36],
      [52, 57],
      [74, 78],
    ],
    pipes: [
      { id: 'p2_1', col: 12, heightTiles: 2 },
      { id: 'p2_2', col: 26, heightTiles: 3 },
      { id: 'p2_3', col: 49, heightTiles: 3 },
    ],
    blocks: [
      { id: 'w2_q1', col: 7, row: 8, type: 'question', hasCoin: true },
      { id: 'w2_q2', col: 9, row: 8, type: 'question', hasCoin: true },

      ...buildRangeBlocks(30, 32, 8, 'brick', 'w2_island1'),
      ...buildRangeBlocks(34, 36, 6, 'brick', 'w2_island2'),
      { id: 'w2_q3', col: 35, row: 2, type: 'question', hasCoin: true },

      ...buildRangeBlocks(41, 47, 8, 'brick', 'w2_deck1'),
      { id: 'w2_q4', col: 43, row: 8, type: 'question', hasCoin: true },
      { id: 'w2_q5', col: 45, row: 8, type: 'question', hasCoin: true },
      ...buildRangeBlocks(43, 46, 4, 'brick', 'w2_deck2'),

      ...buildRangeBlocks(53, 56, 7, 'brick', 'w2_bridge2'),

      ...buildStairs(61, 4, true, 'w2_s2'),
      ...buildStairs(67, 4, false, 'w2_s3'),

      ...buildRangeBlocks(75, 77, 8, 'brick', 'w2_bridge3'),
      { id: 'w2_q6', col: 76, row: 4, type: 'question', hasCoin: true },

      ...buildStairs(83, 7, true, 'w2_final'),
    ],
    goombas: [
      { id: 'g2_1', col: 10, row: 11, dir: -1 },
      { id: 'g2_2', col: 23, row: 11, dir: -1 },
      { id: 'g2_3', col: 42, row: 11, dir: 1 },
      { id: 'g2_4', col: 46, row: 11, dir: -1 },
      { id: 'g2_5', col: 44, row: 7, dir: -1 },
      { id: 'g2_6', col: 65, row: 11, dir: -1 },
      { id: 'g2_7', col: 71, row: 11, dir: -1 },
      { id: 'g2_8', col: 81, row: 11, dir: -1 },
    ],
    coins: [
      { id: 'c2_1', col: 17, row: 6 },
      { id: 'c2_2', col: 18, row: 6 },
      { id: 'c2_3', col: 31, row: 6 },
      { id: 'c2_4', col: 35, row: 4 },
      { id: 'c2_5', col: 54, row: 5 },
      { id: 'c2_6', col: 55, row: 5 },
      { id: 'c2_7', col: 65, row: 5 },
      { id: 'c2_8', col: 66, row: 5 },
      { id: 'c2_9', col: 76, row: 6 },
    ],
    goalCol: 94,
  },

  // =========================================================================
  // 3. HANG ĐỘNG PHA LÊ (Crystal Cavern)
  // =========================================================================
  {
    id: 3,
    name: 'Hang Động Pha Lê',
    shortName: 'Hang Động Pha Lê',
    chapterTitle: 'Chương III · Lòng Đất Bí Ẩn',
    difficultyLabel: 'Mê cung ngầm',
    subtitle: 'Khám phá mạch ngầm đá lam phát sáng cùng các kho báu dấu hỏi ẩn sâu dưới lòng đất',
    biome: 'cavern',
    skyTopColor: '#0F172A',
    skyBottomColor: '#1E3A8A',
    groundFillColor: '#1E40AF',
    groundTopRimColor: '#38BDF8',
    brickFillColor: '#1D4ED8',
    hillColor: '#0284C7',
    totalCols: 108,
    pitCols: [
      [19, 22],
      [37, 41],
      [58, 63],
      [79, 82],
    ],
    pipes: [
      { id: 'p3_1', col: 14, heightTiles: 3 },
      { id: 'p3_2', col: 44, heightTiles: 2 },
      { id: 'p3_3', col: 66, heightTiles: 3 },
    ],
    blocks: [
      // Trần hang động trang trí & các cụm khối kho báu
      ...buildRangeBlocks(7, 11, 8, 'brick', 'w3_c1'),
      { id: 'w3_q1', col: 8, row: 8, type: 'question', hasCoin: true },
      { id: 'w3_q2', col: 10, row: 8, type: 'question', hasCoin: true },
      { id: 'w3_q3', col: 9, row: 4, type: 'question', hasCoin: true },

      // Bệ đá qua vực 1 [19..22]
      ...buildRangeBlocks(19, 21, 7, 'stair', 'w3_plat1'),

      // Khu hầm 2 tầng
      ...buildRangeBlocks(26, 33, 8, 'brick', 'w3_tunnel_low'),
      ...buildRangeBlocks(28, 32, 4, 'brick', 'w3_tunnel_high'),
      { id: 'w3_q4', col: 29, row: 4, type: 'question', hasCoin: true },
      { id: 'w3_q5', col: 31, row: 4, type: 'question', hasCoin: true },

      // Đảo pha lê qua vực [37..41]
      { id: 'w3_st1', col: 38, row: 8, type: 'stair' },
      { id: 'w3_st2', col: 40, row: 6, type: 'stair' },

      // Khu vực giữa hang
      ...buildRangeBlocks(48, 54, 8, 'brick', 'w3_mid'),
      { id: 'w3_q6', col: 50, row: 8, type: 'question', hasCoin: true },
      { id: 'w3_q7', col: 52, row: 8, type: 'question', hasCoin: true },
      { id: 'w3_q8', col: 51, row: 4, type: 'question', hasCoin: true },

      // Cầu qua vực [58..63]
      ...buildRangeBlocks(59, 62, 7, 'brick', 'w3_br2'),

      // Bậc nhảy trước vực cuối
      ...buildStairs(74, 4, true, 'w3_s1'),
      ...buildRangeBlocks(80, 81, 7, 'brick', 'w3_br3'),

      // Bậc thang về đích
      ...buildStairs(86, 7, true, 'w3_final'),
    ],
    goombas: [
      { id: 'g3_1', col: 11, row: 11, dir: -1 },
      { id: 'g3_2', col: 27, row: 11, dir: 1 },
      { id: 'g3_3', col: 31, row: 11, dir: -1 },
      { id: 'g3_4', col: 30, row: 7, dir: -1 },
      { id: 'g3_5', col: 49, row: 11, dir: 1 },
      { id: 'g3_6', col: 53, row: 11, dir: -1 },
      { id: 'g3_7', col: 60, row: 6, dir: -1 },
      { id: 'g3_8', col: 71, row: 11, dir: -1 },
      { id: 'g3_9', col: 73, row: 11, dir: -1 },
    ],
    coins: [
      { id: 'c3_1', col: 19, row: 5 },
      { id: 'c3_2', col: 20, row: 5 },
      { id: 'c3_3', col: 21, row: 5 },
      { id: 'c3_4', col: 38, row: 6 },
      { id: 'c3_5', col: 40, row: 4 },
      { id: 'c3_6', col: 59, row: 5 },
      { id: 'c3_7', col: 60, row: 5 },
      { id: 'c3_8', col: 61, row: 5 },
      { id: 'c3_9', col: 80, row: 5 },
      { id: 'c3_10', col: 81, row: 5 },
    ],
    goalCol: 96,
  },

  // =========================================================================
  // 4. RỪNG ĐÊM ĐOM ĐÓM (Firefly Starlight Woods)
  // =========================================================================
  {
    id: 4,
    name: 'Rừng Đêm Đom Đóm',
    shortName: 'Rừng Đêm Đom Đóm',
    chapterTitle: 'Chương IV · Khu Rừng Ánh Sao',
    difficultyLabel: 'Nhảy chuẩn xác',
    subtitle: 'Băng qua tán rừng cổ thụ rực sáng ánh đom đóm dưới bầu trời đêm đầy sao',
    biome: 'night_forest',
    skyTopColor: '#090D16',
    skyBottomColor: '#1E1B4B',
    groundFillColor: '#14532D',
    groundTopRimColor: '#86EFAC',
    brickFillColor: '#365314',
    hillColor: '#15803D',
    totalCols: 112,
    pitCols: [
      [15, 18],
      [29, 34],
      [47, 52],
      [67, 72],
      [83, 86],
    ],
    pipes: [
      { id: 'p4_1', col: 21, heightTiles: 3 },
      { id: 'p4_2', col: 43, heightTiles: 2 },
      { id: 'p4_3', col: 75, heightTiles: 3 },
    ],
    blocks: [
      { id: 'w4_q1', col: 7, row: 8, type: 'question', hasCoin: true },
      ...buildStairs(11, 3, true, 'w4_s1'),

      // Các nhánh cây / bệ gạch bắc qua vực [29..34]
      ...buildRangeBlocks(29, 30, 8, 'brick', 'w4_b1'),
      ...buildRangeBlocks(32, 34, 5, 'brick', 'w4_b2'),
      { id: 'w4_q2', col: 33, row: 2, type: 'question', hasCoin: true },

      // Nhà trên cây 2 tầng
      ...buildRangeBlocks(37, 41, 8, 'brick', 'w4_tree1'),
      { id: 'w4_q3', col: 39, row: 4, type: 'question', hasCoin: true },

      // Nhịp cầu đom đóm qua vực [47..52]
      { id: 'w4_p1', col: 48, row: 8, type: 'stair' },
      { id: 'w4_p2', col: 50, row: 6, type: 'stair' },
      { id: 'w4_p3', col: 52, row: 8, type: 'stair' },

      // Đấu trường rừng đêm
      ...buildRangeBlocks(56, 63, 8, 'brick', 'w4_arena'),
      { id: 'w4_q4', col: 58, row: 8, type: 'question', hasCoin: true },
      { id: 'w4_q5', col: 61, row: 8, type: 'question', hasCoin: true },

      // Vực rộng [67..72]
      ...buildRangeBlocks(68, 71, 6, 'brick', 'w4_high_br'),
      { id: 'w4_q6', col: 69, row: 2, type: 'question', hasCoin: true },
      { id: 'w4_q7', col: 70, row: 2, type: 'question', hasCoin: true },

      // Vực [83..86]
      ...buildRangeBlocks(84, 85, 7, 'brick', 'w4_last_br'),

      // Bậc thang về đích
      ...buildStairs(89, 8, true, 'w4_final'),
    ],
    goombas: [
      { id: 'g4_1', col: 9, row: 11, dir: -1 },
      { id: 'g4_2', col: 25, row: 11, dir: -1 },
      { id: 'g4_3', col: 38, row: 11, dir: 1 },
      { id: 'g4_4', col: 40, row: 7, dir: -1 },
      { id: 'g4_5', col: 57, row: 11, dir: 1 },
      { id: 'g4_6', col: 60, row: 11, dir: -1 },
      { id: 'g4_7', col: 63, row: 11, dir: -1 },
      { id: 'g4_8', col: 59, row: 7, dir: -1 },
      { id: 'g4_9', col: 79, row: 11, dir: -1 },
      { id: 'g4_10', col: 81, row: 11, dir: -1 },
    ],
    coins: [
      { id: 'c4_1', col: 16, row: 6 },
      { id: 'c4_2', col: 17, row: 6 },
      { id: 'c4_3', col: 30, row: 6 },
      { id: 'c4_4', col: 33, row: 3 },
      { id: 'c4_5', col: 48, row: 6 },
      { id: 'c4_6', col: 50, row: 4 },
      { id: 'c4_7', col: 52, row: 6 },
      { id: 'c4_8', col: 69, row: 4 },
      { id: 'c4_9', col: 70, row: 4 },
      { id: 'c4_10', col: 84, row: 5 },
    ],
    goalCol: 100,
  },

  // =========================================================================
  // 5. ĐỈNH TUYẾT VĨNH CỬU (Eternal Frost Peak)
  // =========================================================================
  {
    id: 5,
    name: 'Đỉnh Tuyết Vĩnh Cửu',
    shortName: 'Đỉnh Tuyết Vĩnh Cửu',
    chapterTitle: 'Chương V · Sườn Núi Băng Giá',
    difficultyLabel: 'Độ khó cao',
    subtitle: 'Tuyết rơi trắng xóa trên các mỏm băng cheo leo dưới bầu trời cực quang xanh biếc',
    biome: 'snow_peak',
    skyTopColor: '#0F172A',
    skyBottomColor: '#0284C7',
    groundFillColor: '#334155',
    groundTopRimColor: '#F8FAFC',
    brickFillColor: '#0369A1',
    hillColor: '#64748B',
    totalCols: 116,
    pitCols: [
      [14, 18],
      [27, 32],
      [44, 50],
      [65, 70],
      [82, 87],
    ],
    pipes: [
      { id: 'p5_1', col: 20, heightTiles: 3 },
      { id: 'p5_2', col: 53, heightTiles: 3 },
      { id: 'p5_3', col: 73, heightTiles: 2 },
    ],
    blocks: [
      { id: 'w5_q1', col: 6, row: 8, type: 'question', hasCoin: true },
      ...buildStairs(10, 3, true, 'w5_s1'),
      ...buildRangeBlocks(15, 17, 7, 'brick', 'w5_ice1'),

      // Các mỏm băng qua vực [27..32]
      { id: 'w5_st1', col: 28, row: 8, type: 'stair' },
      { id: 'w5_st2', col: 30, row: 6, type: 'stair' },
      { id: 'w5_st3', col: 32, row: 8, type: 'stair' },

      // Thành lũy băng 2 tầng
      ...buildRangeBlocks(35, 41, 8, 'brick', 'w5_fort1'),
      { id: 'w5_q2', col: 37, row: 4, type: 'question', hasCoin: true },
      { id: 'w5_q3', col: 39, row: 4, type: 'question', hasCoin: true },

      // Nhịp cầu băng qua vực [44..50]
      ...buildRangeBlocks(45, 46, 8, 'brick', 'w5_br1'),
      ...buildRangeBlocks(48, 49, 5, 'brick', 'w5_br2'),
      { id: 'w5_q4', col: 48, row: 2, type: 'question', hasCoin: true },

      // Thung lũng Goomba giữa núi tuyết
      ...buildRangeBlocks(57, 62, 8, 'brick', 'w5_mid'),
      { id: 'w5_q5', col: 59, row: 8, type: 'question', hasCoin: true },
      { id: 'w5_q6', col: 60, row: 8, type: 'question', hasCoin: true },

      // Cầu qua vực [65..70]
      ...buildRangeBlocks(66, 69, 6, 'brick', 'w5_br3'),

      // Nhịp nhảy cuối qua vực [82..87]
      ...buildStairs(78, 3, true, 'w5_s2'),
      ...buildRangeBlocks(83, 86, 6, 'brick', 'w5_br4'),

      // Bậc thang vinh quang
      ...buildStairs(91, 8, true, 'w5_final'),
    ],
    goombas: [
      { id: 'g5_1', col: 8, row: 11, dir: -1 },
      { id: 'g5_2', col: 23, row: 11, dir: -1 },
      { id: 'g5_3', col: 25, row: 11, dir: -1 },
      { id: 'g5_4', col: 36, row: 11, dir: 1 },
      { id: 'g5_5', col: 40, row: 11, dir: -1 },
      { id: 'g5_6', col: 38, row: 7, dir: -1 },
      { id: 'g5_7', col: 57, row: 11, dir: 1 },
      { id: 'g5_8', col: 60, row: 11, dir: -1 },
      { id: 'g5_9', col: 63, row: 11, dir: -1 },
      { id: 'g5_10', col: 76, row: 11, dir: -1 },
    ],
    coins: [
      { id: 'c5_1', col: 15, row: 5 },
      { id: 'c5_2', col: 16, row: 5 },
      { id: 'c5_3', col: 28, row: 6 },
      { id: 'c5_4', col: 30, row: 4 },
      { id: 'c5_5', col: 32, row: 6 },
      { id: 'c5_6', col: 45, row: 6 },
      { id: 'c5_7', col: 49, row: 3 },
      { id: 'c5_8', col: 67, row: 4 },
      { id: 'c5_9', col: 68, row: 4 },
      { id: 'c5_10', col: 84, row: 4 },
    ],
    goalCol: 103,
  },

  // =========================================================================
  // 6. THÀNH CỔ HOÀNG HÔN (Sunset Citadel — Final Challenge)
  // =========================================================================
  {
    id: 6,
    name: 'Thành Cổ Hoàng Hôn',
    shortName: 'Thành Cổ Hoàng Hôn',
    chapterTitle: 'Chương Cuối · Đỉnh Vinh Quang',
    difficultyLabel: 'Đại thử thách',
    subtitle: 'Pháo đài cổ rực lửa dưới ánh hoàng hôn đỏ thẫm — bài kiểm tra tối thượng cho mọi kỹ năng',
    biome: 'sunset_citadel',
    skyTopColor: '#450A0A',
    skyBottomColor: '#EA580C',
    groundFillColor: '#451A03',
    groundTopRimColor: '#F59E0B',
    brickFillColor: '#7F1D1D',
    hillColor: '#991B1B',
    totalCols: 122,
    pitCols: [
      [13, 17],
      [25, 31],
      [42, 49],
      [63, 69],
      [81, 88],
    ],
    pipes: [
      { id: 'p6_1', col: 19, heightTiles: 3 },
      { id: 'p6_2', col: 51, heightTiles: 3 },
      { id: 'p6_3', col: 72, heightTiles: 3 },
    ],
    blocks: [
      { id: 'w6_q1', col: 6, row: 8, type: 'question', hasCoin: true },
      ...buildStairs(9, 3, true, 'w6_s1'),
      ...buildRangeBlocks(14, 16, 7, 'brick', 'w6_b1'),

      // Chuỗi đảo đá qua vực [25..31]
      { id: 'w6_i1', col: 26, row: 8, type: 'stair' },
      { id: 'w6_i2', col: 28, row: 6, type: 'stair' },
      { id: 'w6_i3', col: 30, row: 5, type: 'stair' },
      { id: 'w6_q2', col: 30, row: 2, type: 'question', hasCoin: true },

      // Pháo đài trung tâm
      ...buildRangeBlocks(34, 40, 8, 'brick', 'w6_citadel'),
      { id: 'w6_q3', col: 36, row: 4, type: 'question', hasCoin: true },
      { id: 'w6_q4', col: 38, row: 4, type: 'question', hasCoin: true },

      // Vực lớn [42..49]
      ...buildRangeBlocks(43, 44, 8, 'brick', 'w6_br1'),
      ...buildRangeBlocks(46, 48, 5, 'brick', 'w6_br2'),

      // Đấu trường Goomba
      ...buildRangeBlocks(54, 60, 8, 'brick', 'w6_arena'),
      { id: 'w6_q5', col: 56, row: 8, type: 'question', hasCoin: true },
      { id: 'w6_q6', col: 58, row: 8, type: 'question', hasCoin: true },

      // Vực [63..69]
      { id: 'w6_i4', col: 64, row: 8, type: 'stair' },
      { id: 'w6_i5', col: 66, row: 6, type: 'stair' },
      { id: 'w6_i6', col: 68, row: 8, type: 'stair' },

      // Vực cuối [81..88]
      ...buildStairs(77, 4, true, 'w6_s2'),
      ...buildRangeBlocks(82, 84, 6, 'brick', 'w6_br3'),
      ...buildRangeBlocks(86, 87, 5, 'brick', 'w6_br4'),

      // Bậc thang chiến thắng cuối cùng
      ...buildStairs(93, 8, true, 'w6_final'),
    ],
    goombas: [
      { id: 'g6_1', col: 8, row: 11, dir: -1 },
      { id: 'g6_2', col: 22, row: 11, dir: -1 },
      { id: 'g6_3', col: 35, row: 11, dir: 1 },
      { id: 'g6_4', col: 39, row: 11, dir: -1 },
      { id: 'g6_5', col: 37, row: 7, dir: -1 },
      { id: 'g6_6', col: 54, row: 11, dir: 1 },
      { id: 'g6_7', col: 57, row: 11, dir: -1 },
      { id: 'g6_8', col: 60, row: 11, dir: -1 },
      { id: 'g6_9', col: 57, row: 7, dir: 1 },
      { id: 'g6_10', col: 74, row: 11, dir: -1 },
      { id: 'g6_11', col: 76, row: 11, dir: -1 },
    ],
    coins: [
      { id: 'c6_1', col: 14, row: 5 },
      { id: 'c6_2', col: 15, row: 5 },
      { id: 'c6_3', col: 26, row: 6 },
      { id: 'c6_4', col: 28, row: 4 },
      { id: 'c6_5', col: 43, row: 6 },
      { id: 'c6_6', col: 47, row: 3 },
      { id: 'c6_7', col: 64, row: 6 },
      { id: 'c6_8', col: 66, row: 4 },
      { id: 'c6_9', col: 68, row: 6 },
      { id: 'c6_10', col: 83, row: 4 },
      { id: 'c6_11', col: 86, row: 3 },
    ],
    goalCol: 108,
  },
];
