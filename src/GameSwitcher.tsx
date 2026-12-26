import { useState } from 'react';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import { GameDialog } from './ui/GameChrome';

const GameSwitcher = registerPlugin<{ openGame(options: { game: 'mario' | 'poke' }): Promise<void> }>('GameSwitcher');

export function GameSwitcherDialog({ target, onClose }: { target: 'mario' | 'poke'; onClose: () => void }) {
  const [error, setError] = useState('');
  const name = target === 'mario' ? 'SuperMario Reborn' : 'PokéConnect';
  const open = async () => {
    if (!Capacitor.isNativePlatform()) { setError('Tính năng mở qua lại hoạt động trên Android khi đã cài cả hai ứng dụng.'); return; }
    try { await GameSwitcher.openGame({ game: target }); onClose(); }
    catch { setError('Chưa tìm thấy ' + name + ' trên thiết bị này.'); }
  };
  return <GameDialog title="Trò chơi khác" icon={<Gamepad2 size={18} />} onClose={onClose}>
    <p className="gc-dialog-note">Mở trò chơi đã cài trên thiết bị.</p>
    <button type="button" className="gc-primary" onClick={() => void open()}>{name}<ArrowUpRight size={16} /></button>
    {error && <p role="status" className="gc-dialog-error">{error}</p>}
  </GameDialog>;
}
