import { useState, type CSSProperties } from 'react';
import { Check, Map, Play } from 'lucide-react';
import { GameDialog } from '../ui/GameChrome';
import { LEVELS } from './levels';

export function MarioLevelPicker({ current, completed, newGame, onClose, onStart }: {
  current: number; completed: number[]; newGame: boolean; onClose: () => void; onStart: (index: number) => void;
}) {
  const [selected, setSelected] = useState(current);
  const level = LEVELS[selected];
  return <GameDialog title={newGame ? 'Ván mới' : 'Màn đấu'} icon={<Map size={19} />} onClose={onClose}>
    <div className="gc-level-grid" style={{ '--level-columns': 3 } as CSSProperties}>
      {LEVELS.map((item, index) => <button type="button" key={item.id} aria-pressed={selected === index}
        onClick={() => setSelected(index)}>M{index + 1}{completed.includes(item.id) && <Check size={13} />}</button>)}
    </div>
    <div className="gc-level-description"><span>{level.difficultyLabel}</span><h3>{level.name}</h3><p>{level.subtitle}</p></div>
    <button type="button" className="gc-primary" onClick={() => onStart(selected)}><Play size={16} /> Chơi màn {selected + 1}</button>
  </GameDialog>;
}
