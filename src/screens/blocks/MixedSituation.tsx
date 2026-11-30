import { useId } from 'react';
import { PracticeCard } from '../../components/practice-ui';
import { Icon } from '../../components/ui';
import type { MixedSituation } from '../../content/mixedPractice';
import { MCItem } from './items';
import './mixed-situation.css';

export function MixedSituationView({ situation, picked, onPick }: {
  situation: MixedSituation;
  picked?: number;
  onPick: (option: number, correct: boolean) => void;
}) {
  const goalId = useId();
  return (
    <PracticeCard className="mixed-situation" aria-labelledby={goalId}>
      <div className="mixed-situation-heading">
        <span className="mixed-situation-icon"><Icon name="coach" size={20} /></span>
        <h2 id={goalId}>{situation.goal}</h2>
      </div>
      <p className="mixed-situation-context">{situation.context}</p>
      <MCItem q={situation.question} picked={picked} onPick={onPick} explanation={situation.explanation} />
    </PracticeCard>
  );
}
