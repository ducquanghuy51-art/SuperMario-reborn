import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Trophy,
  Skull,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  HelpCircle,
  X,
  Play,
  Pause,
  UserCheck,
  Check,
  Map,
  Coins,
  Star,
  Flag,
  ChevronDown,
  Gamepad2,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import { GameSwitcherDialog } from './GameSwitcher';
import { addMarioRecord, readMarioRecords } from './game/marioRecords';
import {
  TILE_SIZE,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GROUND_ROW,
  LEVELS,
  BlockType,
  LevelConfig,
} from './game/levels';
import {
  drawMarioSprite,
  drawGoombaSprite,
  drawBlockTile,
  drawCoinSprite,
  drawGoalFlagpole,
  drawWarpPipe,
  MARIO_SKINS,
  MarioSkinId,
} from './game/sprites';

type GameStatus = 'PLAYING' | 'DYING' | 'GAME_OVER' | 'YOU_WIN';

interface RuntimeBlock {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: BlockType;
  hasCoin: boolean;
  bounceY: number;
  bounceVel: number;
  isTopGround?: boolean;
  isPipeCollider?: boolean;
}

interface RuntimePipe {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RuntimeGoomba {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  state: 'walking' | 'squashed' | 'dead';
  squashTimer: number;
}

interface RuntimeCoin {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  collected: boolean;
}

interface FloatingScore {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  alpha: number;
}

interface PopCoinEffect {
  id: number;
  x: number;
  y: number;
  vy: number;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

const GRAVITY = 0.56;
const MAX_FALL_SPEED = 12.5;
const MOVE_ACCEL = 0.56;
const MOVE_FRICTION = 0.82;
const MAX_MOVE_SPEED = 4.65;
const JUMP_VELOCITY = -12.5;
const GOOMBA_SPEED = 1.35;
const COYOTE_FRAMES = 6;
const JUMP_BUFFER_FRAMES = 6;

function readSetting<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value) as T;
  } catch { return fallback; }
}

function TouchControl({ label, action, onChange, children }: {
  label: string;
  action: 'left' | 'right' | 'jump';
  onChange: (key: 'left' | 'right' | 'jump', pressed: boolean) => void;
  children: React.ReactNode;
}) {
  const pointers = useRef(new Set<number>());
  const [pressed, setPressed] = useState(false);
  const release = (id: number) => {
    if (!pointers.current.delete(id)) return;
    if (!pointers.current.size) { setPressed(false); onChange(action, false); }
  };
  useEffect(() => () => { onChange(action, false); }, [action, onChange]);
  return <button type="button" className={'touch-control touch-' + action} aria-label={label} data-pressed={pressed}
    onContextMenu={(event) => event.preventDefault()}
    onPointerDown={(event) => {
      event.preventDefault();
      pointers.current.add(event.pointerId);
      setPressed(true);
      event.currentTarget.setPointerCapture(event.pointerId);
      onChange(action, true);
    }}
    onPointerUp={(event) => release(event.pointerId)}
    onPointerCancel={(event) => release(event.pointerId)}
    onLostPointerCapture={(event) => release(event.pointerId)}
    onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { setPressed(true); onChange(action, true); } }}
    onKeyUp={(event) => { if (event.key === 'Enter' || event.key === ' ') { setPressed(false); onChange(action, false); } }}>
    {children}
  </button>;
}

function SkinPreviewCanvas({ skinId, isSelected }: { skinId: MarioSkinId; isSelected: boolean }) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let frameId: number;
    let tick = 0;

    const renderPreview = () => {
      tick += 1;
      const canvas = previewCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const fakeVx = isSelected ? 3.5 : 0;
          drawMarioSprite(
            ctx,
            14,
            7,
            44,
            60,
            'right',
            true,
            fakeVx,
            tick,
            false,
            0,
            skinId
          );
        }
      }
      frameId = requestAnimationFrame(renderPreview);
    };

    frameId = requestAnimationFrame(renderPreview);
    return () => cancelAnimationFrame(frameId);
  }, [skinId, isSelected]);

  return (
    <canvas
      ref={previewCanvasRef}
      width={72}
      height={72}
      className="w-16 h-16 shrink-0 rounded-lg bg-slate-950/90 border border-slate-800"
    />
  );
}

export default function App() {
  const [currentLevelIdx, setCurrentLevelIdx] = useState<number>(() => {
    const saved = readSetting('mario-level', 0);
    return Number.isInteger(saved) && saved >= 0 && saved < LEVELS.length ? saved : 0;
  });
  const [completedLevelIds, setCompletedLevelIds] = useState<number[]>(() => {
    const saved = readSetting<number[]>('mario-completed', []);
    return Array.isArray(saved) ? saved.filter((id) => LEVELS.some((level) => level.id === id)) : [];
  });
  const [selectedSkin, setSelectedSkin] = useState<MarioSkinId>(() => {
    const saved = readSetting<MarioSkinId>('mario-skin', 'classic');
    return MARIO_SKINS.some((skin) => skin.id === saved) ? saved : 'classic';
  });
  const [gameStatus, setGameStatus] = useState<GameStatus>('PLAYING');
  const [deathReason, setDeathReason] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [coins, setCoins] = useState<number>(0);
  const [defeatedGoombas, setDefeatedGoombas] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [isPaused, setIsPaused] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => readSetting('mario-best', 0));
  const pausedRef = useRef(false);
  const keepScoreOnNextRef = useRef(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [showSkinModal, setShowSkinModal] = useState<boolean>(false);
  const [showWorldMapModal, setShowWorldMapModal] = useState<boolean>(false);
  const [showRecordsModal, setShowRecordsModal] = useState(false);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [records, setRecords] = useState(() => readMarioRecords(readSetting<unknown>('mario-records-v1', [])));
  const recordedStatus = useRef<GameStatus>('PLAYING');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const selectedSkinRef = useRef<MarioSkinId>(selectedSkin);

  useEffect(() => {
    try {
      localStorage.setItem('mario-level', JSON.stringify(currentLevelIdx));
      localStorage.setItem('mario-completed', JSON.stringify(completedLevelIds));
      localStorage.setItem('mario-skin', JSON.stringify(selectedSkin));
      localStorage.setItem('mario-best', JSON.stringify(bestScore));
    } catch { /* Storage unavailable */ }
  }, [currentLevelIdx, completedLevelIds, selectedSkin, bestScore]);

  useEffect(() => {
    pausedRef.current = isPaused || showHelpModal || showSkinModal || showWorldMapModal || showRecordsModal || showSwitcher;
    if (pausedRef.current && engineRef.current) {
      engineRef.current.keys = { left: false, right: false, jump: false };
      soundEngine.suspend();
    }
  }, [isPaused, showHelpModal, showSkinModal, showWorldMapModal, showRecordsModal, showSwitcher]);

  useEffect(() => {
    if (Capacitor.isNativePlatform() && (gameStatus === 'YOU_WIN' || gameStatus === 'GAME_OVER')) {
      void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    }
  }, [gameStatus]);

  useEffect(() => {
    const pause = () => {
      pausedRef.current = true;
      setIsPaused(true);
      if (engineRef.current) engineRef.current.keys = { left: false, right: false, jump: false };
      soundEngine.suspend();
    };
    const visibility = () => { if (document.hidden) pause(); };
    document.addEventListener('visibilitychange', visibility);
    let removed = false;
    const cleanups: (() => void)[] = [];
    if (Capacitor.isNativePlatform()) {
      void NativeApp.addListener('appStateChange', ({ isActive }) => { if (!isActive) pause(); })
        .then((handle) => { if (removed) void handle.remove(); else cleanups.push(() => { void handle.remove(); }); });
    }
    return () => { removed = true; document.removeEventListener('visibilitychange', visibility); cleanups.forEach((fn) => fn()); };
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let removed = false;
    let cleanup: (() => void) | undefined;
    void NativeApp.addListener('backButton', () => {
      if (showSwitcher) setShowSwitcher(false);
      else if (showRecordsModal) setShowRecordsModal(false);
      else if (showHelpModal) setShowHelpModal(false);
      else if (showSkinModal) setShowSkinModal(false);
      else if (showWorldMapModal) setShowWorldMapModal(false);
      else if (isPaused) setIsPaused(false);
      else setIsPaused(true);
    }).then((handle) => { if (removed) void handle.remove(); else cleanup = () => { void handle.remove(); }; });
    return () => { removed = true; cleanup?.(); };
  }, [showHelpModal, showSkinModal, showWorldMapModal, showRecordsModal, showSwitcher, isPaused]);

  useEffect(() => {
    selectedSkinRef.current = selectedSkin;
  }, [selectedSkin]);

  const engineRef = useRef<{
    status: GameStatus;
    deathPauseTimer: number;
    level: LevelConfig;
    cameraX: number;
    animTick: number;
    flagProgress: number;
    score: number;
    coins: number;
    defeatedGoombas: number;
    player: {
      x: number;
      y: number;
      prevBottom: number;
      width: number;
      height: number;
      vx: number;
      vy: number;
      isGrounded: boolean;
      coyoteTimer: number;
      jumpBufferTimer: number;
      facing: 'left' | 'right';
      squashScaleY: number;
    };
    blocks: RuntimeBlock[];
    pipes: RuntimePipe[];
    pitSet: Set<number>;
    goombas: RuntimeGoomba[];
    worldCoins: RuntimeCoin[];
    floatingScores: FloatingScore[];
    popCoins: PopCoinEffect[];
    particles: Particle[];
    keys: {
      left: boolean;
      right: boolean;
      jump: boolean;
    };
  } | null>(null);

  const spawnParticles = (
    x: number,
    y: number,
    count: number,
    color: string,
    speed: number = 3.2
  ) => {
    if (!engineRef.current) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = speed * (0.5 + Math.random() * 0.7);
      engineRef.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 1.2,
        size: Math.random() > 0.4 ? 5 : 4,
        color,
        life: 18 + Math.floor(Math.random() * 10),
        maxLife: 28,
      });
    }
  };

  const initLevel = useCallback((levelIndex: number, keepScore: boolean = false) => {
    const level = LEVELS[levelIndex] || LEVELS[0];
    const pitSet = new Set<number>();
    level.pitCols.forEach(([start, end]) => {
      for (let c = start; c <= end; c++) {
        pitSet.add(c);
      }
    });

    const blocks: RuntimeBlock[] = [];
    for (let c = 0; c < level.totalCols; c++) {
      if (!pitSet.has(c)) {
        blocks.push({
          id: `g_${c}_${GROUND_ROW}`,
          x: c * TILE_SIZE,
          y: GROUND_ROW * TILE_SIZE,
          width: TILE_SIZE,
          height: TILE_SIZE,
          type: 'ground',
          hasCoin: false,
          bounceY: 0,
          bounceVel: 0,
          isTopGround: true,
        });
        blocks.push({
          id: `g_${c}_${GROUND_ROW + 1}`,
          x: c * TILE_SIZE,
          y: (GROUND_ROW + 1) * TILE_SIZE,
          width: TILE_SIZE,
          height: TILE_SIZE,
          type: 'ground',
          hasCoin: false,
          bounceY: 0,
          bounceVel: 0,
          isTopGround: false,
        });
      }
    }

    const pipes: RuntimePipe[] = [];
    level.pipes.forEach((p) => {
      const pipeW = TILE_SIZE * 2;
      const pipeH = p.heightTiles * TILE_SIZE;
      const pipeX = p.col * TILE_SIZE;
      const pipeY = (GROUND_ROW - p.heightTiles) * TILE_SIZE;
      pipes.push({
        id: p.id,
        x: pipeX,
        y: pipeY,
        width: pipeW,
        height: pipeH,
      });
      blocks.push({
        id: `pipe_col_${p.id}`,
        x: pipeX + 2,
        y: pipeY,
        width: pipeW - 4,
        height: pipeH,
        type: 'stair',
        hasCoin: false,
        bounceY: 0,
        bounceVel: 0,
        isPipeCollider: true,
      });
    });

    level.blocks.forEach((b) => {
      blocks.push({
        id: b.id,
        x: b.col * TILE_SIZE,
        y: b.row * TILE_SIZE,
        width: TILE_SIZE,
        height: TILE_SIZE,
        type: b.type,
        hasCoin: Boolean(b.hasCoin),
        bounceY: 0,
        bounceVel: 0,
      });
    });

    const goombas: RuntimeGoomba[] = level.goombas.map((g) => ({
      id: g.id,
      x: g.col * TILE_SIZE + 2,
      y: g.row * TILE_SIZE + 2,
      width: 28,
      height: 30,
      vx: g.dir * GOOMBA_SPEED,
      vy: 0,
      state: 'walking',
      squashTimer: 0,
    }));

    const worldCoins: RuntimeCoin[] = level.coins.map((c) => ({
      id: c.id,
      x: c.col * TILE_SIZE + 4,
      y: c.row * TILE_SIZE + 4,
      width: 24,
      height: 24,
      collected: false,
    }));

    const prevScore = keepScore && engineRef.current ? engineRef.current.score : 0;
    const prevCoins = keepScore && engineRef.current ? engineRef.current.coins : 0;
    const prevDefeated = keepScore && engineRef.current ? engineRef.current.defeatedGoombas : 0;

    const startY = GROUND_ROW * TILE_SIZE - 46;
    engineRef.current = {
      status: 'PLAYING',
      deathPauseTimer: 0,
      level,
      cameraX: 0,
      animTick: 0,
      flagProgress: 0,
      score: prevScore,
      coins: prevCoins,
      defeatedGoombas: prevDefeated,
      player: {
        x: 3 * TILE_SIZE,
        y: startY,
        prevBottom: startY + 46,
        width: 28,
        height: 46,
        vx: 0,
        vy: 0,
        isGrounded: false,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        facing: 'right',
        squashScaleY: 1,
      },
      blocks,
      pipes,
      pitSet,
      goombas,
      worldCoins,
      floatingScores: [],
      popCoins: [],
      particles: [],
      keys: {
        left: false,
        right: false,
        jump: false,
      },
    };

    setScore(prevScore);
    setCoins(prevCoins);
    setDefeatedGoombas(prevDefeated);
    setDeathReason('');
    setGameStatus('PLAYING');
    setIsPaused(false);
  }, []);

  useEffect(() => {
    const keepScore = keepScoreOnNextRef.current;
    keepScoreOnNextRef.current = false;
    initLevel(currentLevelIdx, keepScore);
  }, [currentLevelIdx, initLevel]);

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!engineRef.current || pausedRef.current) return;
      const state = engineRef.current;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        state.keys.left = true;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        state.keys.right = true;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!state.keys.jump) {
          state.player.jumpBufferTimer = JUMP_BUFFER_FRAMES;
        }
        state.keys.jump = true;
      } else if (e.code === 'KeyR') {
        initLevel(currentLevelIdx, false);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!engineRef.current) return;
      const state = engineRef.current;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        state.keys.left = false;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        state.keys.right = false;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        state.keys.jump = false;
        if (state.player.vy < -4.5) {
          state.player.vy *= 0.56;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [currentLevelIdx, initLevel]);

  const checkAABB = (
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ) => {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  };

  // Main 60FPS Game Loop
  useEffect(() => {
    let animationFrameId: number;

    const addFloatingScore = (x: number, y: number, text: string, color: string = '#FDE047') => {
      if (!engineRef.current) return;
      engineRef.current.floatingScores.push({
        id: Math.random(),
        x,
        y,
        vy: -1.7,
        text,
        color,
        alpha: 1,
      });
    };

    const updatePhysics = () => {
      const state = engineRef.current;
      if (!state) return;

      state.animTick += 1;

      state.player.squashScaleY += (1 - state.player.squashScaleY) * 0.25;

      for (const blk of state.blocks) {
        if (blk.bounceY < 0 || blk.bounceVel !== 0) {
          blk.bounceY += blk.bounceVel;
          blk.bounceVel += 1.25;
          if (blk.bounceY >= 0) {
            blk.bounceY = 0;
            blk.bounceVel = 0;
          }
        }
      }

      for (let i = state.popCoins.length - 1; i >= 0; i--) {
        const pc = state.popCoins[i];
        pc.y += pc.vy;
        pc.vy += 0.65;
        pc.life -= 1;
        if (pc.life <= 0) {
          state.popCoins.splice(i, 1);
        }
      }

      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.22;
        pt.life -= 1;
        if (pt.life <= 0) {
          state.particles.splice(i, 1);
        }
      }

      for (let i = state.floatingScores.length - 1; i >= 0; i--) {
        const fs = state.floatingScores[i];
        fs.y += fs.vy;
        fs.alpha -= 0.022;
        if (fs.alpha <= 0) {
          state.floatingScores.splice(i, 1);
        }
      }

      if (state.status === 'DYING') {
        if (state.deathPauseTimer > 0) {
          state.deathPauseTimer -= 1;
          if (state.deathPauseTimer === 0) {
            state.player.vy = -10.5;
          }
        } else {
          state.player.y += state.player.vy;
          state.player.vy += 0.48;
          if (state.player.y > CANVAS_HEIGHT + 90) {
            state.status = 'GAME_OVER';
            setGameStatus('GAME_OVER');
          }
        }
        return;
      }

      if (state.status === 'YOU_WIN') {
        if (state.flagProgress < 1) {
          state.flagProgress = Math.min(1, state.flagProgress + 0.028);
        }
        const groundTop = GROUND_ROW * TILE_SIZE - state.player.height;
        if (state.player.y < groundTop) {
          state.player.y = Math.min(groundTop, state.player.y + 4.5);
        }
        return;
      }

      if (state.status !== 'PLAYING') {
        return;
      }

      const p = state.player;
      p.prevBottom = p.y + p.height;

      if (p.isGrounded) {
        p.coyoteTimer = COYOTE_FRAMES;
      } else if (p.coyoteTimer > 0) {
        p.coyoteTimer -= 1;
      }

      if (p.jumpBufferTimer > 0) {
        p.jumpBufferTimer -= 1;
      }

      // 1. Horizontal Movement Input
      if (state.keys.left && !state.keys.right) {
        p.vx = Math.max(p.vx - MOVE_ACCEL, -MAX_MOVE_SPEED);
        p.facing = 'left';
      } else if (state.keys.right && !state.keys.left) {
        p.vx = Math.min(p.vx + MOVE_ACCEL, MAX_MOVE_SPEED);
        p.facing = 'right';
      } else {
        p.vx *= MOVE_FRICTION;
        if (Math.abs(p.vx) < 0.08) p.vx = 0;
      }

      const activeSkinObj =
        MARIO_SKINS.find((s) => s.id === selectedSkinRef.current) || MARIO_SKINS[0];

      if (p.isGrounded && Math.abs(p.vx) > 3.4 && state.animTick % 6 === 0) {
        spawnParticles(
          p.facing === 'right' ? p.x + 2 : p.x + p.width - 2,
          p.y + p.height - 2,
          2,
          activeSkinObj.particleColor,
          1.2
        );
      }

      // 2. Responsive Jump Execution
      if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
        p.vy = JUMP_VELOCITY;
        p.isGrounded = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        p.squashScaleY = 1.18;
        soundEngine.playJump();
        spawnParticles(p.x + p.width / 2, p.y + p.height, 6, activeSkinObj.particleColor, 2.0);
      }

      // 3. Apply Horizontal Velocity & Resolve X-Axis Block Collisions
      p.x += p.vx;
      if (p.x < state.cameraX + 4) {
        p.x = state.cameraX + 4;
        if (p.vx < 0) p.vx = 0;
      }

      for (const blk of state.blocks) {
        if (Math.abs(blk.x - p.x) > 104) continue;

        if (checkAABB(p.x, p.y, p.width, p.height, blk.x, blk.y, blk.width, blk.height)) {
          if (p.vx > 0) {
            p.x = blk.x - p.width;
            p.vx = 0;
          } else if (p.vx < 0) {
            p.x = blk.x + blk.width;
            p.vx = 0;
          }
        }
      }

      // 4. Apply Gravity & Resolve Y-Axis Block Collisions
      const wasAirborne = !p.isGrounded && p.vy > 4;
      p.vy = Math.min(p.vy + GRAVITY, MAX_FALL_SPEED);
      p.y += p.vy;
      p.isGrounded = false;

      for (const blk of state.blocks) {
        if (Math.abs(blk.x - p.x) > 104) continue;

        if (checkAABB(p.x, p.y, p.width, p.height, blk.x, blk.y, blk.width, blk.height)) {
          if (p.vy > 0) {
            p.y = blk.y - p.height;
            p.vy = 0;
            p.isGrounded = true;
            if (wasAirborne) {
              p.squashScaleY = 0.84;
            }
          } else if (p.vy < 0) {
            p.y = blk.y + blk.height;
            p.vy = 1.4;
            if (!blk.isPipeCollider) {
              blk.bounceY = -8;
              blk.bounceVel = 0.55;
            }

            if (blk.type === 'question' && blk.hasCoin) {
              blk.type = 'empty';
              blk.hasCoin = false;
              state.score += 50;
              state.coins += 1;
              setScore(state.score);
              setCoins(state.coins);
              soundEngine.playCoin();
              state.popCoins.push({
                id: Math.random(),
                x: blk.x + 4,
                y: blk.y - 24,
                vy: -7.8,
                life: 24,
              });
              spawnParticles(blk.x + 16, blk.y, 8, '#FDE047', 3.2);
              addFloatingScore(blk.x + 16, blk.y - 18, '+50', '#FDE047');
            } else {
              soundEngine.playBump();
              spawnParticles(blk.x + 16, blk.y + blk.height, 4, '#FCA044', 1.8);
            }
          }
        }
      }

      // 5. Pit Fall -> Immediate Game Over
      if (p.y > CANVAS_HEIGHT + 24) {
        state.status = 'GAME_OVER';
        setDeathReason('Mario đã rơi xuống vực sâu!');
        setGameStatus('GAME_OVER');
        soundEngine.playGameOver();
        return;
      }

      // 6. Collect Floating Coins
      for (const coin of state.worldCoins) {
        if (coin.collected) continue;
        if (checkAABB(p.x, p.y, p.width, p.height, coin.x, coin.y, coin.width, coin.height)) {
          coin.collected = true;
          state.score += 50;
          state.coins += 1;
          setScore(state.score);
          setCoins(state.coins);
          soundEngine.playCoin();
          spawnParticles(coin.x + 12, coin.y + 12, 7, '#FDE047', 2.6);
          addFloatingScore(coin.x + 12, coin.y, '+50', '#FDE047');
        }
      }

      // 7. Update Goombas & Check Mario-Goomba Collision
      for (const g of state.goombas) {
        if (g.state === 'dead') continue;

        if (g.state === 'squashed') {
          g.squashTimer -= 1;
          if (g.squashTimer <= 0) {
            g.state = 'dead';
          }
          continue;
        }

        if (Math.abs(g.x - p.x) > CANVAS_WIDTH * 1.4) continue;

        g.x += g.vx;

        for (const blk of state.blocks) {
          if (Math.abs(blk.x - g.x) > 96) continue;
          if (checkAABB(g.x, g.y, g.width, g.height, blk.x, blk.y, blk.width, blk.height)) {
            if (g.vx > 0) {
              g.x = blk.x - g.width;
              g.vx = -GOOMBA_SPEED;
            } else {
              g.x = blk.x + blk.width;
              g.vx = GOOMBA_SPEED;
            }
          }
        }

        g.vy = Math.min(g.vy + GRAVITY, MAX_FALL_SPEED);
        g.y += g.vy;
        let goombaGrounded = false;

        for (const blk of state.blocks) {
          if (Math.abs(blk.x - g.x) > 96) continue;
          if (checkAABB(g.x, g.y, g.width, g.height, blk.x, blk.y, blk.width, blk.height)) {
            if (g.vy >= 0) {
              g.y = blk.y - g.height;
              g.vy = 0;
              goombaGrounded = true;
            }
          }
        }

        if (goombaGrounded) {
          const probeX = g.vx > 0 ? g.x + g.width + 2 : g.x - 2;
          const probeY = g.y + g.height + 4;
          const hasFloorAhead = state.blocks.some(
            (blk) =>
              probeX >= blk.x &&
              probeX <= blk.x + blk.width &&
              probeY >= blk.y &&
              probeY <= blk.y + blk.height
          );
          if (!hasFloorAhead) {
            g.vx = -g.vx;
          }
        }

        if (
          checkAABB(
            p.x + 2,
            p.y + 2,
            p.width - 4,
            p.height - 2,
            g.x + 2,
            g.y + 2,
            g.width - 4,
            g.height - 2
          )
        ) {
          const isStompingFromAbove = p.vy > 0 && p.prevBottom <= g.y + g.height * 0.68;

          if (isStompingFromAbove) {
            g.state = 'squashed';
            g.squashTimer = 22;
            p.vy = -9.2;
            p.isGrounded = false;
            p.squashScaleY = 1.2;
            state.score += 100;
            state.defeatedGoombas += 1;
            setScore(state.score);
            setDefeatedGoombas(state.defeatedGoombas);
            soundEngine.playStomp();
            spawnParticles(g.x + 14, g.y + 16, 10, '#FCA044', 3.4);
            addFloatingScore(g.x + 14, g.y - 8, '+100', '#4ADE80');
          } else {
            state.status = 'DYING';
            state.deathPauseTimer = 14;
            p.vx = 0;
            p.vy = 0;
            setDeathReason('Mario đã chạm phải nấm độc Goomba!');
            soundEngine.playGameOver();
            return;
          }
        }
      }

      // 8. Check Victory Condition: Flagpole OR Gold Block
      const poleX = state.level.goalCol * TILE_SIZE + 16;
      const groundY = GROUND_ROW * TILE_SIZE;
      const poleHeight = 256;
      const goldBlockX = poleX + 44;
      const goldBlockY = groundY - 96;

      const touchedFlagpole = checkAABB(
        p.x,
        p.y,
        p.width,
        p.height,
        poleX - 8,
        groundY - poleHeight,
        18,
        poleHeight
      );
      const touchedGoldBlock = checkAABB(
        p.x,
        p.y,
        p.width,
        p.height,
        goldBlockX,
        goldBlockY,
        32,
        32
      );

      if (touchedFlagpole || touchedGoldBlock) {
        state.status = 'YOU_WIN';
        state.score += 500;
        setScore(state.score);
        setGameStatus('YOU_WIN');
        setCompletedLevelIds((prev) =>
          prev.includes(state.level.id) ? prev : [...prev, state.level.id]
        );
        soundEngine.playWin();
        spawnParticles(p.x + 14, p.y, 18, '#FDE047', 4.2);
        addFloatingScore(p.x + 14, p.y - 16, '+500', '#FDE047');
        return;
      }

      // 9. Smooth Side-Scrolling Camera
      const targetCamX = p.x - CANVAS_WIDTH * 0.35;
      const maxCamX = state.level.totalCols * TILE_SIZE - CANVAS_WIDTH;
      if (targetCamX > state.cameraX) {
        state.cameraX = Math.min(maxCamX, state.cameraX + (targetCamX - state.cameraX) * 0.18);
      }
    };

    const renderScene = () => {
      const canvas = canvasRef.current;
      const state = engineRef.current;
      if (!canvas || !state) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = false;
      const camX = Math.floor(state.cameraX);
      const biome = state.level.biome;

      // 1. Atmospheric Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      skyGrad.addColorStop(0, state.level.skyTopColor);
      skyGrad.addColorStop(1, state.level.skyBottomColor);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const groundY = GROUND_ROW * TILE_SIZE;

      // 2. Biome-Specific Atmospheric Backdrop (Stars, Fireflies, Crystals, Snow, Sun, or Clouds)
      if (biome === 'night_forest') {
        // Twinkling Stars & Crescent Moon
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(740 - camX * 0.05, 74, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = state.level.skyTopColor;
        ctx.beginPath();
        ctx.arc(750 - camX * 0.05, 68, 21, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 32; i++) {
          const sx = ((i * 137) % CANVAS_WIDTH);
          const sy = ((i * 59) % 190) + 16;
          const twinkle = Math.sin(state.animTick * 0.08 + i) > 0.2 ? 3 : 2;
          ctx.fillStyle = i % 3 === 0 ? '#FDE047' : '#E2E8F0';
          ctx.fillRect(sx, sy, twinkle, twinkle);
        }

        // Glowing Fireflies drifting across the forest
        for (let i = 0; i < 16; i++) {
          const fx = ((i * 210 + state.animTick * 0.8) % (state.level.totalCols * TILE_SIZE)) - camX;
          const fy = 180 + Math.sin(state.animTick * 0.06 + i * 2) * 70;
          if (fx > -20 && fx < CANVAS_WIDTH + 20) {
            ctx.fillStyle = 'rgba(190, 242, 100, 0.35)';
            ctx.beginPath();
            ctx.arc(fx, fy, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ECFCCB';
            ctx.fillRect(fx - 2, fy - 2, 4, 4);
          }
        }
      } else if (biome === 'cavern') {
        // Underground Cavern Ceiling Stalactites & Glowing Crystal Motes
        ctx.fillStyle = '#0B1120';
        ctx.fillRect(0, 0, CANVAS_WIDTH, 22);
        for (let i = 0; i < 48; i++) {
          const sx = i * 85 - Math.floor(camX * 0.5);
          if (sx > -60 && sx < CANVAS_WIDTH + 60) {
            const sh = 24 + (i % 3) * 16;
            ctx.fillStyle = '#1E293B';
            ctx.beginPath();
            ctx.moveTo(sx, 18);
            ctx.lineTo(sx + 18, 18 + sh);
            ctx.lineTo(sx + 36, 18);
            ctx.closePath();
            ctx.fill();

            // Glowing crystal tip
            ctx.fillStyle = '#38BDF8';
            ctx.fillRect(sx + 15, 12 + sh, 6, 6);
          }
        }
      } else if (biome === 'snow_peak') {
        // Falling Snowflakes
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        for (let i = 0; i < 36; i++) {
          const sx = (i * 97 - Math.floor(state.animTick * 0.7) + CANVAS_WIDTH * 10) % CANVAS_WIDTH;
          const sy = (i * 53 + Math.floor(state.animTick * 1.4)) % groundY;
          ctx.fillRect(sx, sy, i % 2 === 0 ? 4 : 3, i % 2 === 0 ? 4 : 3);
        }
      } else if (biome === 'sunset_citadel') {
        // Giant Crimson-Gold Setting Sun on Horizon
        const sunX = 680 - camX * 0.08;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
        ctx.beginPath();
        ctx.arc(sunX, 145, 58, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(sunX, 145, 42, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant Clouds (for open-sky biomes)
      if (biome !== 'cavern') {
        for (let i = 0; i < 18; i++) {
          const cloudWorldX = i * 260 + 70;
          const cx = cloudWorldX - Math.floor(camX * 0.35);
          const cy = i % 2 === 0 ? 58 : 98;
          if (cx > -120 && cx < CANVAS_WIDTH + 120) {
            ctx.fillStyle =
              biome === 'night_forest'
                ? 'rgba(148, 163, 184, 0.25)'
                : biome === 'sunset_citadel'
                ? 'rgba(254, 215, 170, 0.55)'
                : 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(cx, cy, 68, 22);
            ctx.fillRect(cx + 12, cy - 12, 44, 14);
          }
        }
      }

      // Retro Hills & Bushes along the ground
      for (let i = 0; i < 24; i++) {
        const bushCol = i * 5 + 2;
        const hasPipeNearby = state.level.pipes.some(
          (pipe) => Math.abs(pipe.col - bushCol) <= 2
        );
        if (
          !hasPipeNearby &&
          !state.pitSet.has(bushCol) &&
          !state.pitSet.has(bushCol + 1) &&
          bushCol < state.level.goalCol - 4
        ) {
          const bx = bushCol * TILE_SIZE - camX;
          if (bx > -120 && bx < CANVAS_WIDTH + 120) {
            if (i % 2 === 0) {
              ctx.fillStyle = state.level.hillColor;
              ctx.beginPath();
              ctx.moveTo(bx, groundY);
              ctx.lineTo(bx + 36, groundY - 46);
              ctx.lineTo(bx + 52, groundY - 46);
              ctx.lineTo(bx + 88, groundY);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
              ctx.lineWidth = 2;
              ctx.stroke();
            } else {
              ctx.fillStyle = state.level.groundTopRimColor;
              ctx.fillRect(bx + 4, groundY - 18, 52, 18);
              ctx.fillRect(bx + 14, groundY - 26, 32, 10);
            }
          }
        }
      }

      // Deep Pit Abyss Shading
      state.level.pitCols.forEach(([startCol, endCol]) => {
        const px = startCol * TILE_SIZE - camX;
        const pw = (endCol - startCol + 1) * TILE_SIZE;
        if (px + pw > 0 && px < CANVAS_WIDTH) {
          const grad = ctx.createLinearGradient(0, groundY, 0, CANVAS_HEIGHT);
          grad.addColorStop(0, 'rgba(15, 23, 42, 0.35)');
          grad.addColorStop(1, 'rgba(2, 6, 23, 0.92)');
          ctx.fillStyle = grad;
          ctx.fillRect(px, groundY, pw, CANVAS_HEIGHT - groundY);
        }
      });

      // 3. Blocks (with biome-custom ground & brick colors)
      for (const blk of state.blocks) {
        if (blk.isPipeCollider) continue;
        const screenX = blk.x - camX;
        if (screenX + blk.width < -10 || screenX > CANVAS_WIDTH + 10) continue;
        drawBlockTile(
          ctx,
          blk.type,
          screenX,
          blk.y + Math.floor(blk.bounceY),
          blk.width,
          state.animTick,
          Boolean(blk.isTopGround),
          state.level.groundFillColor,
          state.level.groundTopRimColor,
          state.level.brickFillColor
        );
      }

      // 4. Classic Green Warp Pipes
      for (const pipe of state.pipes) {
        const screenX = pipe.x - camX;
        if (screenX + pipe.width < -10 || screenX > CANVAS_WIDTH + 10) continue;
        drawWarpPipe(ctx, screenX, pipe.y, pipe.width, pipe.height);
      }

      // 5. End Flagpole, Gold Block & Castle
      const poleScreenX = state.level.goalCol * TILE_SIZE + 16 - camX;
      if (poleScreenX > -160 && poleScreenX < CANVAS_WIDTH + 240) {
        drawGoalFlagpole(ctx, poleScreenX, groundY, 256, state.flagProgress, state.animTick);
      }

      // 6. Coins
      for (const coin of state.worldCoins) {
        if (coin.collected) continue;
        const screenX = coin.x - camX;
        if (screenX + coin.width < 0 || screenX > CANVAS_WIDTH) continue;
        drawCoinSprite(ctx, screenX, coin.y, coin.width, state.animTick);
      }

      for (const pc of state.popCoins) {
        drawCoinSprite(ctx, pc.x - camX, pc.y, 24, state.animTick * 2);
      }

      // 7. Goombas
      for (const g of state.goombas) {
        if (g.state === 'dead') continue;
        const screenX = g.x - camX;
        if (screenX + g.width < -20 || screenX > CANVAS_WIDTH + 20) continue;
        drawGoombaSprite(
          ctx,
          screenX,
          g.y,
          g.width,
          g.height,
          g.state,
          state.animTick
        );
      }

      // 8. Mario
      const p = state.player;
      const baseVisualW = 36;
      const baseVisualH = 50;
      const drawH = Math.round(baseVisualH * p.squashScaleY);
      const drawW = Math.round(baseVisualW * (2 - p.squashScaleY));
      const drawX = Math.floor(p.x - camX + (p.width - drawW) / 2);
      const drawY = Math.floor(p.y + (p.height - drawH));

      drawMarioSprite(
        ctx,
        drawX,
        drawY,
        drawW,
        drawH,
        p.facing,
        p.isGrounded,
        p.vx,
        state.animTick,
        state.status === 'DYING',
        p.vy,
        selectedSkinRef.current
      );

      // 9. Particles
      for (const pt of state.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.floor(pt.x - camX), Math.floor(pt.y), pt.size, pt.size);
        ctx.restore();
      }

      // 10. Floating Scores
      for (const fs of state.floatingScores) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, fs.alpha);
        ctx.font = 'bold 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0F172A';
        ctx.fillText(fs.text, fs.x - camX + 1, fs.y + 1);
        ctx.fillStyle = fs.color;
        ctx.fillText(fs.text, fs.x - camX, fs.y);
        ctx.restore();
      }
    };

    let lastTime: number | null = null;
    let accumulator = 0;
    let wasPaused = false;
    const step = 1000 / 60;
    const tick = (time: number) => {
      if (pausedRef.current) {
        lastTime = null;
        accumulator = 0;
        if (!wasPaused) renderScene();
        wasPaused = true;
      } else {
        if (lastTime !== null) accumulator += Math.min(50, time - lastTime);
        const firstFrame = lastTime === null;
        lastTime = time;
        let updated = false;
        while (accumulator >= step) {
          updatePhysics();
          accumulator -= step;
          updated = true;
        }
        if (updated || firstFrame) renderScene();
        wasPaused = false;
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  };

  const handleRestart = () => {
    initLevel(currentLevelIdx, false);
  };

  const handleNextLevel = () => {
    const nextIdx = (currentLevelIdx + 1) % LEVELS.length;
    keepScoreOnNextRef.current = true;
    setCurrentLevelIdx(nextIdx);
  };

  const setVirtualKey = useCallback((key: 'left' | 'right' | 'jump', pressed: boolean) => {
    if (!engineRef.current || (pressed && pausedRef.current)) return;
    const state = engineRef.current;
    if (pressed && Capacitor.isNativePlatform()) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    if (key === 'jump') {
      if (pressed && !state.keys.jump) {
        state.player.jumpBufferTimer = JUMP_BUFFER_FRAMES;
      } else if (!pressed && state.player.vy < -4.5) {
        state.player.vy *= 0.56;
      }
    }
    state.keys[key] = pressed;
  }, []);

  useEffect(() => {
    if (score > bestScore) setBestScore(score);
  }, [score, bestScore]);

  useEffect(() => {
    if (gameStatus === 'PLAYING') { recordedStatus.current = 'PLAYING'; return; }
    if ((gameStatus !== 'YOU_WIN' && gameStatus !== 'GAME_OVER') || recordedStatus.current === gameStatus) return;
    recordedStatus.current = gameStatus;
    const state = engineRef.current;
    if (!state) return;
    const entry = { score: state.score, coins: state.coins, level: currentLevelIdx + 1,
      won: gameStatus === 'YOU_WIN', date: new Date().toISOString() };
    setRecords((previous) => addMarioRecord(previous, entry));
  }, [gameStatus, currentLevelIdx]);

  useEffect(() => {
    try { localStorage.setItem('mario-records-v1', JSON.stringify(records)); } catch { /* Storage unavailable */ }
  }, [records]);

  const currentLevel = LEVELS[currentLevelIdx];
  const currentSkinInfo = MARIO_SKINS.find((s) => s.id === selectedSkin) || MARIO_SKINS[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="game-header">
        <button type="button" className="game-brand" onClick={() => setShowSwitcher(true)} aria-label="Trò chơi khác">
          <span className="brand-mark" aria-hidden="true">M</span>
          <span className="brand-name">SuperMario <small>Reborn</small></span><ChevronDown size={14} aria-hidden="true" />
        </button>
        <nav className="game-navigation" aria-label="Menu trò chơi">
          <button type="button" aria-label="Màn đấu" title="Màn đấu" aria-current="page">
            <Gamepad2 size={17} /><span>Màn đấu</span>
          </button>
          <button type="button" onClick={() => setShowSkinModal(true)} aria-label="Nhân vật" title={currentSkinInfo.name}>
            <UserCheck size={17} /><span>Nhân vật</span>
          </button>
          <button type="button" onClick={() => setShowHelpModal(true)} aria-label="Hướng dẫn" title="Hướng dẫn">
            <HelpCircle size={17} /><span>Hướng dẫn</span>
          </button>
          <button type="button" onClick={() => setShowRecordsModal(true)} aria-label="Kỷ lục" title="Kỷ lục">
            <Trophy size={17} /><span>Kỷ lục</span>
          </button>
        </nav>
        <div className="header-actions">
          <button type="button" onClick={handleToggleMute} aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}>
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button type="button" onClick={() => setIsPaused((value) => !value)}
            aria-label={isPaused ? 'Tiếp tục' : 'Tạm dừng'} title={isPaused ? 'Tiếp tục' : 'Tạm dừng'}>
            {isPaused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button type="button" className="restart-action" onClick={handleRestart} aria-label="Chơi lại" title="Chơi lại">
            <RotateCcw size={17} /><span>Chơi lại</span>
          </button>
        </div>
      </header>

      {/* Main Game Workspace */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-3 max-w-[1120px] w-full mx-auto">
        <div className="game-shell w-full max-w-[896px] rounded-xl border border-slate-800/90 bg-slate-900/90 shadow-2xl overflow-hidden">
          {/* Interactive 6-World Named Selector Grid — Zero Horizontal Scrollbar */}
          <div className="level-strip grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 px-3 py-2 bg-slate-950/80 border-b border-slate-800/90">
            {LEVELS.map((lvl, idx) => {
              const isActive = currentLevelIdx === idx;
              const isDone = completedLevelIds.includes(lvl.id);
              return (
                <button
                  key={lvl.id}
                  onClick={() => setCurrentLevelIdx(idx)}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer flex items-center justify-center gap-1 truncate ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 font-semibold shadow-xs'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800/80'
                  }`}
                  title={`${idx + 1}. ${lvl.name} — ${lvl.subtitle}`}
                >
                  <span className="truncate">
                    {idx + 1}. {lvl.shortName}
                  </span>
                  {isDone && (
                    <Check
                      className={`w-3 h-3 shrink-0 ${
                        isActive ? 'text-slate-950' : 'text-emerald-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="game-hud" aria-label="Thông tin màn chơi">
            <div className="hud-level">
              <Flag size={15} aria-hidden="true" />
              <span className="hud-level-number">Màn {String(currentLevelIdx + 1).padStart(2, '0')}</span>
              <span className="hud-level-name">{currentLevel.name}</span>
              <button type="button" className="select-level-button" onClick={() => setShowWorldMapModal(true)} aria-label="Chọn màn" title="Chọn màn"><Map size={15} /></button>
            </div>
            <div className="hud-metrics">
              <span className="hud-metric metric-score" title="Điểm số"><Star size={16} /><span className="sr-only">Điểm</span><strong>{String(score).padStart(5, '0')}</strong></span>
              <span className="hud-metric metric-coins" title="Tiền xu"><Coins size={16} /><span className="sr-only">Xu</span><strong>{String(coins).padStart(2, '0')}</strong></span>
              <span className="hud-metric metric-best" title="Kỷ lục"><Trophy size={16} /><span className="sr-only">Kỷ lục</span><strong>{bestScore}</strong></span>
              <span className="hud-metric metric-goomba" title="Goomba đã hạ"><span className="goomba-dot" /><span className="sr-only">Goomba đã hạ</span><strong>{defeatedGoombas}</strong></span>
            </div>
          </div>

          {/* 2D Canvas Viewport */}
          <div className="game-viewport relative w-full aspect-[2/1] bg-[#0F172A] overflow-hidden select-none">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="w-full h-full block"
            />

            {isPaused && (
              <div className="pause-overlay">
                <div><h2>Đã tạm dừng</h2>
                  <button type="button" onClick={() => setIsPaused(false)}><Play size={18} /> Tiếp tục</button>
                </div>
              </div>
            )}

            {/* GAME OVER OVERLAY */}
            {gameStatus === 'GAME_OVER' && (
              <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-6 z-20">
                <div className="max-w-sm w-full bg-slate-900 border border-slate-800 rounded-xl p-6 text-center shadow-2xl">
                  <div className="w-11 h-11 rounded-full bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto mb-3">
                    <Skull className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-white tracking-tight mb-1">
                    Game Over
                  </h2>
                  <p className="text-sm text-slate-300 mb-5">
                    {deathReason || 'Mario đã gặp nạn trên hành trình!'}
                  </p>

                  <div className="flex items-center justify-center gap-3 text-xs text-slate-400 mb-5 py-2.5 border-y border-slate-800">
                    <span>
                      Điểm: <strong className="font-mono text-amber-400">{score}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Xu: <strong className="font-mono text-yellow-300">{coins}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Goomba: <strong className="font-mono text-emerald-400">{defeatedGoombas}</strong>
                    </span>
                  </div>

                  <button
                    onClick={handleRestart}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Chơi lại</span>
                  </button>
                </div>
              </div>
            )}

            {/* YOU WIN OVERLAY */}
            {gameStatus === 'YOU_WIN' && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-6 z-20">
                <div className="max-w-sm w-full bg-slate-900 border border-amber-500/40 rounded-xl p-6 text-center shadow-2xl">
                  <div className="w-11 h-11 rounded-full bg-amber-400/15 text-amber-400 flex items-center justify-center mx-auto mb-3">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-amber-400 tracking-tight mb-1">
                    You Win
                  </h2>
                  <p className="text-sm text-slate-300 mb-5">
                    Chinh phục thành công vùng đất <strong className="text-white">{currentLevel.name}</strong>!
                  </p>

                  <div className="flex items-center justify-center gap-3 text-xs text-slate-300 mb-5 py-2.5 border-y border-slate-800">
                    <span>
                      Điểm: <strong className="font-mono text-amber-400">{score}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Xu: <strong className="font-mono text-yellow-300">{coins}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Goomba: <strong className="font-mono text-emerald-400">{defeatedGoombas}</strong>
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-2.5">
                    <button
                      onClick={handleRestart}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Chơi lại</span>
                    </button>

                    {currentLevelIdx < LEVELS.length - 1 && (
                      <button
                        onClick={handleNextLevel}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Vùng đất tiếp</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Multi-touch controls support simultaneous movement and jumping. */}
          <div className="control-deck">
            <div className="control-hint">Di chuyển <b>← →</b> · Nhảy <b>Space</b></div>
            <div className="touch-controls">
              <div className="direction-controls">
                <TouchControl action="left" label="Đi sang trái" onChange={setVirtualKey}><ArrowLeft size={25} strokeWidth={2.2} /></TouchControl>
                <TouchControl action="right" label="Đi sang phải" onChange={setVirtualKey}><ArrowRight size={25} strokeWidth={2.2} /></TouchControl>
              </div>
              <TouchControl action="jump" label="Nhảy" onChange={setVirtualKey}><ArrowUp size={25} strokeWidth={2.3} /><span>Nhảy</span></TouchControl>
            </div>
          </div>
        </div>
      </main>

      {showSwitcher && <GameSwitcherDialog target="poke" onClose={() => setShowSwitcher(false)} />}

      {showRecordsModal && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50" onClick={() => setShowRecordsModal(false)}>
          <section role="dialog" aria-modal="true" aria-label="Kỷ lục" className="mario-records" onClick={(event) => event.stopPropagation()}>
            <div className="mario-records-heading"><h2><Trophy size={20} /> Kỷ lục</h2>
              <button type="button" onClick={() => setShowRecordsModal(false)} aria-label="Đóng"><X size={19} /></button></div>
            <p className="mario-records-sub">Thành tích cá nhân lưu trên thiết bị</p>
            <div className="mario-records-best"><span>Điểm cao nhất</span><strong>{bestScore.toLocaleString('vi-VN')}</strong></div>
            {records.length ? <ol className="mario-records-list">{records.map((record, index) => (
              <li key={`${record.date}-${index}`}><span className="record-rank">#{index + 1}</span>
                <div><strong>{record.score.toLocaleString('vi-VN')} điểm</strong>
                  <small>Màn {String(record.level).padStart(2, '0')} · {record.won ? 'Qua màn' : 'Kết thúc'} · {record.coins} xu</small></div>
                <time dateTime={record.date}>{new Date(record.date).toLocaleDateString('vi-VN')}</time></li>
            ))}</ol> : <p className="mario-records-empty">Chưa có lượt chơi được ghi nhận. Hãy qua màn hoặc kết thúc một lượt để lưu thành tích.</p>}
            <button type="button" className="mario-records-close" onClick={() => setShowRecordsModal(false)}>Về màn đấu</button>
          </section>
        </div>
      )}

      {/* World Map / 6 Story Levels Modal */}
      {showWorldMapModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Map className="w-4 h-4 text-amber-400" />
                <h3 className="font-display text-base font-bold text-white">
                  Chọn màn đấu
                </h3>
              </div>
              <button
                onClick={() => setShowWorldMapModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-md transition-colors cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[65vh] overflow-y-auto pr-1">
              {LEVELS.map((lvl, idx) => {
                const isCurrent = currentLevelIdx === idx;
                const isCompleted = completedLevelIds.includes(lvl.id);
                return (
                  <button
                    key={lvl.id}
                    onClick={() => {
                      setCurrentLevelIdx(idx);
                      setShowWorldMapModal(false);
                    }}
                    className={`flex flex-col justify-between p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-slate-800/90 border-amber-400 shadow-md'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                        <span>{lvl.chapterTitle}</span>
                        <span>{lvl.difficultyLabel}</span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-white mb-1.5 flex items-center gap-2">
                        <span>{lvl.name}</span>
                        {isCompleted && (
                          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed mb-3">
                        {lvl.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                      <span className="text-slate-400 font-mono">
                        {lvl.goombas.length} Goomba · {lvl.pitCols.length} vực sâu
                      </span>
                      <span
                        className={`font-semibold ${
                          isCurrent ? 'text-amber-400' : 'text-slate-300'
                        }`}
                      >
                        {isCurrent ? 'Đang chơi' : 'Khởi hành →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Character Skin Selection Modal */}
      {showSkinModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-amber-400" />
                <h3 className="font-display text-base font-bold text-white">
                  Chọn Phiên Bản Nhân Vật Mario
                </h3>
              </div>
              <button
                onClick={() => setShowSkinModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-md transition-colors cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-[65vh] overflow-y-auto pr-1">
              {MARIO_SKINS.map((skin) => {
                const isSelected = selectedSkin === skin.id;
                return (
                  <button
                    key={skin.id}
                    onClick={() => {
                      setSelectedSkin(skin.id);
                      soundEngine.playCoin();
                    }}
                    className={`w-full flex items-center gap-4 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-800/90 border-amber-400/80 shadow-md'
                        : 'bg-slate-950/50 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
                    }`}
                  >
                    <SkinPreviewCanvas skinId={skin.id} isSelected={isSelected} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-display text-sm font-bold text-white">
                          {skin.name}
                        </span>
                        <span className="text-xs text-slate-400">
                          · Phù hiệu {skin.emblemLetter}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {skin.tagline}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-semibold whitespace-nowrap">
                          <Check className="w-3.5 h-3.5" />
                          <span>Đang chọn</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium whitespace-nowrap">
                          Chọn
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowSkinModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Vào chơi ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help / Rules Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-400" />
                <h3 className="font-display text-base font-bold text-white">
                  Luật chơi & Điều khiển
                </h3>
              </div>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-1 text-slate-400 hover:text-white rounded-md transition-colors cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                <strong className="text-white">1. Di chuyển & Lực nhảy linh hoạt:</strong> Dùng phím mũi tên{' '}
                <code className="text-amber-300 font-mono">←</code>{' '}
                <code className="text-amber-300 font-mono">→</code> để di chuyển. Nhấn nhẹ{' '}
                <code className="text-amber-300 font-mono">Space</code> để nhảy thấp hoặc giữ{' '}
                <code className="text-amber-300 font-mono">Space</code> để nhảy cao vượt qua ống nước và vực sâu.
              </p>
              <p>
                <strong className="text-white">2. Tiêu diệt Goomba:</strong> Chạm vào hông Goomba sẽ khiến Mario thua cuộc. Hãy nhảy lên và rơi từ trên xuống trúng đỉnh đầu Goomba để tiêu diệt nó (<strong className="text-emerald-400">+100 điểm</strong>).
              </p>
              <p>
                <strong className="text-white">3. Khối dấu hỏi (?):</strong> Nhảy húc từ dưới lên vào các khối <strong className="text-amber-400">?</strong> để thu thập tiền xu (<strong className="text-yellow-300">+50 điểm</strong>).
              </p>
              <p>
                <strong className="text-white">4. Về đích:</strong> Chạm vào <strong className="text-amber-400">Cán cờ</strong> hoặc <strong className="text-amber-400">Khối vàng (★)</strong> ở cuối bản đồ để giành chiến thắng.
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Tiếp tục chơi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
