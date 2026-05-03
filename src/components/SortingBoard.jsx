import { useSortingContext } from '../context/SortingContext';
import SortingPanel from './SortingView';
import { SORT_META } from '../lib/algorithms/sorting';

const MEDAL = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

function resolveColumns(layout, activeCount) {
  if (layout === '1') return 1;
  if (layout === '2') return 2;
  if (layout === '3') return 3;
  // 'auto' — fit all in one row
  return Math.max(activeCount, 1);
}

export default function SortingBoard() {
  const { sortStates, enabledAlgos, ranking, gridLayout } = useSortingContext();

  const activeAlgos = Object.keys(SORT_META).filter((k) => enabledAlgos[k]);
  const cols = resolveColumns(gridLayout, activeAlgos.length);

  return (
    <div className="sorting-board">
      <div
        className="sorting-grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {activeAlgos.map((key) => {
          const state = sortStates[key];
          return (
            <SortingPanel
              key={key}
              algoKey={key}
              frame={state?.currentFrame ?? null}
              metrics={state?.metrics ?? null}
              isActive={state?.metrics?.status === 'Sorting'}
            />
          );
        })}
      </div>

      {/* Ranking — shown when all enabled algos are done */}
      {ranking.length > 0 && (
        <div className="ranking-bar">
          <span className="ranking-title">Performance Ranking</span>
          <div className="ranking-list">
            {ranking.map(({ key, swaps, comparisons, executionTime }, i) => (
              <div key={key} className="ranking-item">
                <span className="ranking-medal">{MEDAL[i] ?? `#${i + 1}`}</span>
                <span className="ranking-name" style={{ color: SORT_META[key].color }}>
                  {SORT_META[key].label}
                </span>
                <span className="ranking-detail">
                  {swaps} swaps · {comparisons} cmps · {executionTime} ms
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
