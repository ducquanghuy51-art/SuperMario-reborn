import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronDown, Clock, Pause, Play, Plus, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';

export interface GameNavItem<T extends string> { id: T; label: string; icon: ReactNode }

export function GameTopbar<T extends string>({ brand, subtitle, mark, theme, onBrand, items, active, onNavigate, actions }: {
  brand: string; subtitle?: string; mark: ReactNode; theme: 'mario' | 'poke'; onBrand: () => void;
  items: readonly GameNavItem<T>[]; active: T; onNavigate: (id: T) => void; actions: ReactNode;
}) {
  return <header className="game-topbar">
    <button type="button" className="gc-brand" onClick={onBrand} aria-label={`Mở trò chơi khác từ ${brand}`}>
      <span className={`gc-mark gc-mark-${theme}`} aria-hidden="true">{mark}</span>
      <span className="gc-brand-name">{brand}{subtitle && <small>{subtitle}</small>}</span><ChevronDown size={14} aria-hidden="true" />
    </button>
    <nav className="gc-nav" aria-label="Điều hướng chính">{items.map((item) =>
      <button type="button" key={item.id} aria-label={item.label} aria-current={active === item.id ? 'page' : undefined}
        title={item.label} onClick={() => onNavigate(item.id)}>
        <span className="gc-nav-icon" aria-hidden="true">{item.icon}</span><span className="gc-nav-label">{item.label}</span>
      </button>)}</nav>
    <div className="gc-actions">{actions}</div>
  </header>;
}

export function GameSessionActions({ onNew, onRestart, canRestart = true }: {
  onNew: () => void; onRestart: () => void; canRestart?: boolean;
}) {
  return <>
    <button type="button" className="gc-secondary" onClick={onRestart} disabled={!canRestart} aria-label="Chơi lại" title="Chơi lại">
      <RotateCcw size={16} /><span className="gc-action-label">Chơi lại</span>
    </button>
    <button type="button" className="gc-primary" onClick={onNew} aria-label="Ván mới" title="Ván mới">
      <Plus size={16} /><span className="gc-action-label">Ván mới</span>
    </button>
  </>;
}

export function GamePlaybackControls({ muted, paused, canPause = true, onMute, onPause }: {
  muted: boolean; paused: boolean; canPause?: boolean; onMute: () => void; onPause: () => void;
}) {
  const soundLabel = muted ? 'Bật âm thanh' : 'Tắt âm thanh';
  const pauseLabel = paused ? 'Tiếp tục' : 'Tạm dừng';
  return <div className="gc-playback">
    <button type="button" className="gc-icon-button" onClick={onMute} aria-label={soundLabel} title={soundLabel}>
      {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
    </button>
    <button type="button" className="gc-icon-button" onClick={onPause} disabled={!canPause} aria-label={pauseLabel} title={pauseLabel}>
      {paused ? <Play size={18} /> : <Pause size={18} />}
    </button>
  </div>;
}

export function GameTimer({ value, percent, remaining = false, warning = false }: {
  value: string; percent: number; remaining?: boolean; warning?: boolean;
}) {
  const bounded = Math.max(0, Math.min(100, percent));
  const description = remaining ? 'Thời gian còn lại' : 'Thời gian đã chơi';
  const progressLabel = remaining ? 'Tỷ lệ thời gian còn lại' : 'Tiến độ phút hiện tại';
  return <div className={`gc-timer${warning ? ' gc-timer-warning' : ''}`} title={remaining ? description : description + ' · Thanh hiển thị giây trong phút hiện tại'}>
    <Clock size={17} aria-hidden="true" /><span className="gc-timer-label">{remaining ? 'Còn lại' : 'Đã chơi'}</span>
    <span className="gc-timer-track" role="progressbar" aria-label={progressLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(bounded)}>
      <span style={{ width: bounded + '%' }} />
    </span>
    <strong aria-label={description + ' ' + value}>{value}</strong>
  </div>;
}

export function GameStatusBar({ info, timer, controls }: { info: ReactNode; timer: ReactNode; controls: ReactNode }) {
  return <section className="gc-statusbar" aria-label="Thông tin màn đấu">
    <div className="gc-status-info">{info}</div>{timer}{controls}
  </section>;
}

export function GameDialog({ title, icon, onClose, wide = false, children }: {
  title: string; icon?: ReactNode; onClose: () => void; wide?: boolean; children: ReactNode;
}) {
  const overlay = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusable = () => Array.from(card.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), [tabindex="0"]') ?? []);
    focusable()[0]?.focus();
    const handleKey = (event: KeyboardEvent) => {
      const overlays = document.querySelectorAll('.gc-dialog-overlay');
      if (overlays[overlays.length - 1] !== overlay.current) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeRef.current(); return; }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
    };
    document.addEventListener('keydown', handleKey, true);
    return () => { document.removeEventListener('keydown', handleKey, true); if (previous?.isConnected) previous.focus(); };
  }, []);
  return <div ref={overlay} className="gc-dialog-overlay" onClick={onClose}>
    <section ref={card} className={`gc-dialog${wide ? ' gc-dialog-wide' : ''}`} role="dialog" aria-modal="true"
      aria-label={title} onClick={(event) => event.stopPropagation()}>
      <div className="gc-dialog-header"><h2>{icon && <span aria-hidden="true">{icon}</span>}{title}</h2>
        <button type="button" className="gc-icon-button" onClick={onClose} aria-label="Đóng"><X size={18} /></button></div>
      <div className="gc-dialog-body">{children}</div>
    </section>
  </div>;
}
