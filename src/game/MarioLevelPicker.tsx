import { GameChoiceDialog } from '../ui/GameChrome';
import { LEVELS } from './levels';
import { useState } from 'react';

export function MarioLevelPicker({ current, completed, newGame, onClose, onStart }: {
  current: number; completed: number[]; newGame: boolean; onClose: () => void; onStart: (index: number) => void;
}) {
  const [selected, setSelected] = useState(current);
  const level = LEVELS[selected];
  const rules = [
    level.pitCols.length ? 'Tránh các hố bằng cách nhảy qua.' : '',
    level.goombas.length ? 'Nhảy lên đầu Goomba để hạ chúng.' : '',
    level.blocks.some((block) => block.type === 'question') ? 'Húc khối dấu hỏi từ dưới để lấy xu.' : '',
    'Chạm cờ hoặc khối đích để qua màn.',
  ].filter(Boolean).join(' ');
  return <GameChoiceDialog title={newGame ? 'Ván mới' : 'Màn chơi'} selected={selected} onSelect={setSelected}
    options={LEVELS.map((item, index) => ({ value: index, label: `M${index + 1}`, completed: completed.includes(item.id) }))}
    detail={{ category: level.difficultyLabel, title: level.name, description: level.subtitle, rules }}
    onClose={onClose} onStart={() => onStart(selected)} cover />;
}
