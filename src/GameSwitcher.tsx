import { useState } from 'react';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { ArrowUpRight, Gamepad2, X } from 'lucide-react';
import './gameSwitcher.css';

const GameSwitcher = registerPlugin<{ openGame(options: { game: 'mario' | 'poke' }): Promise<void> }>('GameSwitcher');

export function GameSwitcherDialog({ target, onClose }: { target: 'mario' | 'poke'; onClose: () => void }) {
  const [error, setError] = useState('');
  const name = target === 'mario' ? 'SuperMario Reborn' : 'PokéConnect';
  const open = async () => {
    if (!Capacitor.isNativePlatform()) { setError('Tính năng mở qua lại hoạt động trên Android khi đã cài cả hai ứng dụng.'); return; }
    try { await GameSwitcher.openGame({ game: target }); onClose(); }
    catch { setError(`Chưa tìm thấy ${name} trên thiết bị này.`); }
  };
  return <div className="game-switch-overlay" onClick={onClose}>
    <section className="game-switch-dialog" role="dialog" aria-modal="true" aria-label="Trò chơi khác" onClick={(event) => event.stopPropagation()}>
      <div className="game-switch-heading"><span><Gamepad2 size={19} /> Trò chơi khác</span>
        <button type="button" onClick={onClose} aria-label="Đóng"><X size={19} /></button></div>
      <p>Mở trò chơi đã cài trên thiết bị.</p>
      <button type="button" className="game-switch-open" onClick={() => void open()}>{name}<ArrowUpRight size={18} /></button>
      {error && <p role="status" className="game-switch-error">{error}</p>}
    </section>
  </div>;
}
