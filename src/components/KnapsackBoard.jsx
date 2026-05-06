import { useEffect, useRef } from 'react';
import { useKnapsackContext } from '../context/KnapsackContext';

function resolveColumns(layout) {
  if (layout === '1') return 1;
  if (layout === '2') return 2;
  if (layout === '3') return 3;
  return 3;
}

// ─── Greedy Panel ─────────────────────────────────────────────────────────────
function GreedyPanel({ frame, capacity }) {
  if (!frame) {
    return (
      <div className="ks-panel ks-panel--greedy">
        <div className="ks-panel-header">
          <div>
            <div className="ks-panel-title" style={{ color: '#f5a623' }}>Greedy</div>
            <div className="ks-panel-sub">Fractional · sort by v/w ratio</div>
          </div>
          <div className="ks-complexity-badges">
            <span className="maze-complexity-badge">T: O(n log n)</span>
            <span className="maze-complexity-badge">S: O(n)</span>
          </div>
        </div>
        <div className="ks-idle">Press Play to start</div>
      </div>
    );
  }

  const { sorted, currentIdx, takenItems, weight, value, log, phase } = frame;
  const fillPct = Math.min(100, (weight / capacity) * 100);

  return (
    <div className="ks-panel ks-panel--greedy">
      <div className="ks-panel-header">
        <div>
          <div className="ks-panel-title" style={{ color: '#f5a623' }}>Greedy</div>
          <div className="ks-panel-sub">Fractional · sort by v/w ratio</div>
        </div>
        <div className="ks-complexity-badges">
          <span className="maze-complexity-badge">T: O(n log n)</span>
          <span className="maze-complexity-badge">S: O(n)</span>
          {phase === 'done' && <span className="metric-card-badge" style={{ background: 'rgba(245,166,35,0.15)', color: '#f5a623' }}>Done</span>}
        </div>
      </div>

      {/* Bag fill meter */}
      <div className="ks-meter-row">
        <span>BAG FILL</span>
        <span>{typeof weight === 'number' ? weight.toFixed(1) : 0} / {capacity}</span>
      </div>
      <div className="ks-bar-track">
        <div className="ks-bar-fill ks-bar-fill--greedy" style={{ width: `${fillPct}%` }} />
      </div>

      {/* Items list */}
      <div className="ks-items-list">
        {(sorted ?? []).map((it, i) => {
          const taken = takenItems.find((t) => t.origIdx === it.origIdx);
          let rowClass = 'ks-item-row';
          if (i === currentIdx) rowClass += ' ks-item--current';
          else if (taken?.fraction === 1) rowClass += ' ks-item--taken';
          else if (taken?.fraction > 0 && taken?.fraction < 1) rowClass += ' ks-item--partial';
          else if (i < currentIdx && !taken) rowClass += ' ks-item--skipped';

          return (
            <div key={it.origIdx} className={rowClass}>
              <span className="ks-item-name" style={{ color: '#f5a623' }}>{it.name}</span>
              <span className="ks-item-wv">W:{it.w} V:{it.v}</span>
              <span className="ks-item-ratio">r:{it.ratio.toFixed(2)}</span>
              <span className="ks-item-status">
                {taken?.fraction === 1 ? '✓ full' : taken?.fraction > 0 ? `${(taken.fraction * 100).toFixed(0)}%` : i < currentIdx && !taken ? '✗' : '—'}
              </span>
            </div>
          );
        })}
      </div>

      <div className="ks-log">{log}</div>

      <div className="ks-stats-row">
        <div className="ks-stat">
          <span className="ks-stat-label">Value</span>
          <span className="ks-stat-val" style={{ color: '#f5a623' }}>{typeof value === 'number' ? value.toFixed(2) : 0}</span>
        </div>
        <div className="ks-stat">
          <span className="ks-stat-label">Weight</span>
          <span className="ks-stat-val" style={{ color: '#f5a623' }}>{typeof weight === 'number' ? weight.toFixed(2) : 0}</span>
        </div>
        <div className="ks-stat">
          <span className="ks-stat-label">Items</span>
          <span className="ks-stat-val" style={{ color: '#f5a623' }}>{takenItems?.length ?? 0}</span>
        </div>
      </div>
    </div>
  );
}

// ─── DP Panel ─────────────────────────────────────────────────────────────────
function DPPanel({ frame, items, capacity }) {
  if (!frame) {
    return (
      <div className="ks-panel ks-panel--dp">
        <div className="ks-panel-header">
          <div>
            <div className="ks-panel-title" style={{ color: '#4ecdc4' }}>Dynamic Programming</div>
            <div className="ks-panel-sub">0/1 · bottom-up table O(n×W)</div>
          </div>
          <div className="ks-complexity-badges">
            <span className="maze-complexity-badge">T: O(n×W)</span>
            <span className="maze-complexity-badge">S: O(n×W)</span>
          </div>
        </div>
        <div className="ks-idle">Press Play to start</div>
      </div>
    );
  }

  const { table, activeCell, solutionCells, selectedItems, log, phase } = frame;
  const n = items.length;
  const W = capacity;

  const solutionSet = new Set((solutionCells ?? []).map((c) => `${c.i},${c.w}`));

  return (
    <div className="ks-panel ks-panel--dp">
      <div className="ks-panel-header">
        <div>
          <div className="ks-panel-title" style={{ color: '#4ecdc4' }}>Dynamic Programming</div>
          <div className="ks-panel-sub">0/1 · bottom-up table O(n×W)</div>
        </div>
        <div className="ks-complexity-badges">
          <span className="maze-complexity-badge">T: O(n×W)</span>
          <span className="maze-complexity-badge">S: O(n×W)</span>
          {phase === 'done' && <span className="metric-card-badge" style={{ background: 'rgba(78,205,196,0.15)', color: '#4ecdc4' }}>Done</span>}
        </div>
      </div>

      {/* DP Table */}
      <div className="ks-dp-wrap">
        <table className="ks-dp-table">
          <thead>
            <tr>
              <th>i\w</th>
              {Array.from({ length: W + 1 }, (_, w) => (
                <th key={w}>{w}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: n + 1 }, (_, i) => (
              <tr key={i}>
                <th>{i === 0 ? '∅' : items[i - 1].name}</th>
                {Array.from({ length: W + 1 }, (_, w) => {
                  const val = table?.[i]?.[w] ?? 0;
                  const isActive = activeCell?.i === i && activeCell?.w === w;
                  const isSolution = solutionSet.has(`${i},${w}`);
                  let cls = 'ks-dp-cell';
                  if (isSolution) cls += ' ks-dp-cell--solution';
                  else if (isActive) cls += ' ks-dp-cell--active';
                  else if (val > 0) cls += ' ks-dp-cell--filled';
                  return (
                    <td key={w} className={cls}>{val}</td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ks-log">{log}</div>

      <div className="ks-stats-row">
        <div className="ks-stat">
          <span className="ks-stat-label">Optimal</span>
          <span className="ks-stat-val" style={{ color: '#4ecdc4' }}>
            {table?.[n]?.[W] ?? 0}
          </span>
        </div>
        <div className="ks-stat">
          <span className="ks-stat-label">Items</span>
          <span className="ks-stat-val" style={{ color: '#4ecdc4' }}>
            {selectedItems?.join(', ') || '—'}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Backtracking Tree Canvas ─────────────────────────────────────────────────
function BTTreeCanvas({ tree, activeNodeId }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !tree || tree.length === 0) return;

    const ctx = canvas.getContext('2d');
    const W = canvas.offsetWidth || 400;
    const H = canvas.offsetHeight || 300;
    canvas.width = W * (window.devicePixelRatio || 1);
    canvas.height = H * (window.devicePixelRatio || 1);
    ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a0c0f';
    ctx.fillRect(0, 0, W, H);

    if (tree.length === 0) return;

    // Layout: group nodes by depth
    const byDepth = {};
    tree.forEach((node) => {
      if (!byDepth[node.depth]) byDepth[node.depth] = [];
      byDepth[node.depth].push(node);
    });

    const maxDepth = Math.max(...tree.map((n) => n.depth));
    const levelH = Math.min(60, (H - 20) / (maxDepth + 1));
    const nodeRadius = 14;

    // Assign x positions per depth level
    const positions = {};
    Object.entries(byDepth).forEach(([depth, nodes]) => {
      const d = Number(depth);
      const y = 20 + d * levelH;
      const spacing = Math.min(W / (nodes.length + 1), 80);
      const totalW = spacing * (nodes.length - 1);
      const startX = (W - totalW) / 2;
      nodes.forEach((node, i) => {
        positions[node.id] = { x: startX + i * spacing, y };
      });
    });

    // Draw edges first
    tree.forEach((node) => {
      if (node.parentId === null) return;
      const from = positions[node.parentId];
      const to = positions[node.id];
      if (!from || !to) return;

      ctx.beginPath();
      ctx.moveTo(from.x, from.y + nodeRadius);
      ctx.lineTo(to.x, to.y - nodeRadius);
      ctx.strokeStyle = node.pruned ? 'rgba(255,71,87,0.3)' : 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Draw nodes
    tree.forEach((node) => {
      const pos = positions[node.id];
      if (!pos) return;

      const isActive = node.id === activeNodeId;
      const isBest = node.best;
      const isPruned = node.pruned;

      // Node circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, nodeRadius, 0, Math.PI * 2);

      if (isPruned) {
        ctx.fillStyle = 'rgba(255,71,87,0.2)';
        ctx.strokeStyle = '#ff4757';
      } else if (isBest) {
        ctx.fillStyle = 'rgba(167,139,250,0.25)';
        ctx.strokeStyle = '#a78bfa';
      } else if (isActive) {
        ctx.fillStyle = 'rgba(245,166,35,0.25)';
        ctx.strokeStyle = '#f5a623';
      } else if (node.type === 'include') {
        ctx.fillStyle = 'rgba(57,211,83,0.15)';
        ctx.strokeStyle = 'rgba(57,211,83,0.5)';
      } else if (node.type === 'root') {
        ctx.fillStyle = 'rgba(245,166,35,0.2)';
        ctx.strokeStyle = '#f5a623';
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      }

      ctx.lineWidth = isActive || isBest ? 2 : 1;
      ctx.fill();
      ctx.stroke();

      // Node label
      ctx.fillStyle = isPruned ? '#ff4757' : isBest ? '#a78bfa' : isActive ? '#f5a623' : node.type === 'include' ? '#39d353' : '#6e7681';
      ctx.font = `${nodeRadius < 12 ? 7 : 8}px JetBrains Mono, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Shorten label to fit
      const label = node.label.length > 6 ? node.label.slice(0, 5) + '…' : node.label;
      ctx.fillText(label, pos.x, pos.y);

      // Value below node
      if (node.value > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.font = '7px JetBrains Mono, monospace';
        ctx.fillText(`v:${node.value}`, pos.x, pos.y + nodeRadius + 8);
      }
    });
  }, [tree, activeNodeId]);

  return (
    <canvas
      ref={canvasRef}
      className="ks-bt-canvas"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}

// ─── Backtracking Panel ───────────────────────────────────────────────────────
function BTPanel({ frame }) {
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [frame?.log]);

  if (!frame) {
    return (
      <div className="ks-panel ks-panel--bt">
        <div className="ks-panel-header">
          <div>
            <div className="ks-panel-title" style={{ color: '#a78bfa' }}>Backtracking</div>
            <div className="ks-panel-sub">0/1 · prune + bound O(2ⁿ)</div>
          </div>
          <div className="ks-complexity-badges">
            <span className="maze-complexity-badge">T: O(2ⁿ)</span>
            <span className="maze-complexity-badge">S: O(n)</span>
          </div>
        </div>
        <div className="ks-idle">Press Play to start</div>
      </div>
    );
  }

  const { tree, bestValue, bestItems, log, phase, activeNodeId } = frame;

  // Count stats
  const pruned = (tree ?? []).filter((n) => n.pruned).length;
  const nodes = (tree ?? []).length;

  return (
    <div className="ks-panel ks-panel--bt">
      <div className="ks-panel-header">
        <div>
          <div className="ks-panel-title" style={{ color: '#a78bfa' }}>Backtracking</div>
          <div className="ks-panel-sub">0/1 · prune + bound O(2ⁿ)</div>
        </div>
        <div className="ks-complexity-badges">
          <span className="maze-complexity-badge">T: O(2ⁿ)</span>
          <span className="maze-complexity-badge">S: O(n)</span>
          {phase === 'done' && <span className="metric-card-badge" style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa' }}>Done</span>}
        </div>
      </div>

      {/* Best value meter */}
      <div className="ks-meter-row">
        <span>BEST VALUE SO FAR</span>
        <span style={{ color: '#a78bfa' }}>{bestValue}</span>
      </div>
      <div className="ks-bar-track">
        <div className="ks-bar-fill ks-bar-fill--bt" style={{ width: `${Math.min(100, (bestValue / 30) * 100)}%` }} />
      </div>

      {/* Tree canvas */}
      <div className="ks-bt-canvas-wrap">
        <BTTreeCanvas tree={tree} activeNodeId={activeNodeId} />
      </div>

      {/* Log */}
      <div className="ks-bt-log" ref={logRef}>
        {log}
      </div>

      <div className="ks-stats-row">
        <div className="ks-stat">
          <span className="ks-stat-label">Best Val</span>
          <span className="ks-stat-val" style={{ color: '#a78bfa' }}>{bestValue}</span>
        </div>
        <div className="ks-stat">
          <span className="ks-stat-label">Nodes</span>
          <span className="ks-stat-val" style={{ color: '#a78bfa' }}>{nodes}</span>
        </div>
        <div className="ks-stat">
          <span className="ks-stat-label">Pruned</span>
          <span className="ks-stat-val" style={{ color: '#ff4757' }}>{pruned}</span>
        </div>
        <div className="ks-stat">
          <span className="ks-stat-label">Items</span>
          <span className="ks-stat-val" style={{ color: '#a78bfa', fontSize: '10px' }}>
            {bestItems?.join(', ') || '—'}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Scoreboard ───────────────────────────────────────────────────────────────
function Scoreboard({ algoStates, items, capacity }) {
  const gFrame = algoStates.greedy?.currentFrame;
  const dFrame = algoStates.dp?.currentFrame;
  const bFrame = algoStates.bt?.currentFrame;

  if (!gFrame || !dFrame || !bFrame) return null;
  if (gFrame.phase !== 'done' || dFrame.phase !== 'done' || bFrame.phase !== 'done') return null;

  const n = items.length;
  const W = capacity;
  const dpOptimal = dFrame.table?.[n]?.[W] ?? 0;
  const btOptimal = bFrame.bestValue ?? 0;
  const gValue = gFrame.value ?? 0;

  const best = Math.max(dpOptimal, btOptimal);

  return (
    <div className="ks-scoreboard">
      <div className="ks-sb-title">── FINAL COMPARISON ──</div>
      <div className="ks-score-grid">
        {/* Greedy */}
        <div className="ks-score-cell">
          <div className="ks-sc-head" style={{ color: '#f5a623' }}>Greedy (Fractional)</div>
          <div className="ks-sc-row"><span className="ks-sc-key">Value obtained</span><span className="ks-sc-val">{gValue.toFixed(2)}</span></div>
          <div className="ks-sc-row">
            <span className="ks-sc-key">Optimal for 0/1?</span>
            <span className="ks-sc-val" style={{ color: Math.floor(gValue) >= best ? '#39d353' : '#f5a623' }}>
              {Math.floor(gValue) >= best ? '✓ Yes (lucky!)' : '✗ Suboptimal'}
            </span>
          </div>
          <div className="ks-sc-row"><span className="ks-sc-key">Time complexity</span><span className="ks-sc-val">O(n log n)</span></div>
          <div className="ks-sc-row"><span className="ks-sc-key">Note</span><span className="ks-sc-val">Fractional only</span></div>
        </div>

        {/* DP */}
        <div className="ks-score-cell">
          <div className="ks-sc-head" style={{ color: '#4ecdc4' }}>Dynamic Programming</div>
          <div className="ks-sc-row"><span className="ks-sc-key">Value obtained</span><span className="ks-sc-val">{dpOptimal}</span></div>
          <div className="ks-sc-row"><span className="ks-sc-key">Optimal?</span><span className="ks-sc-val" style={{ color: '#39d353' }}>✓ Yes (always)</span></div>
          <div className="ks-sc-row"><span className="ks-sc-key">Time complexity</span><span className="ks-sc-val">O(n × W)</span></div>
          <div className="ks-sc-row"><span className="ks-sc-key">Note</span><span className="ks-sc-val">Pseudo-polynomial</span></div>
        </div>

        {/* Backtracking */}
        <div className="ks-score-cell">
          <div className="ks-sc-head" style={{ color: '#a78bfa' }}>Backtracking</div>
          <div className="ks-sc-row"><span className="ks-sc-key">Value obtained</span><span className="ks-sc-val">{btOptimal}</span></div>
          <div className="ks-sc-row"><span className="ks-sc-key">Optimal?</span><span className="ks-sc-val" style={{ color: '#39d353' }}>✓ Yes (always)</span></div>
          <div className="ks-sc-row"><span className="ks-sc-key">Time complexity</span><span className="ks-sc-val">O(2ⁿ) worst</span></div>
          <div className="ks-sc-row">
            <span className="ks-sc-key">Pruned branches</span>
            <span className="ks-sc-val" style={{ color: '#ff4757' }}>
              {(bFrame.tree ?? []).filter((n) => n.pruned).length} saved!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Board ───────────────────────────────────────────────────────────────
export default function KnapsackBoard() {
  const { algoStates, items, capacity, gridLayout } = useKnapsackContext();

  const gFrame = algoStates.greedy?.currentFrame ?? null;
  const dFrame = algoStates.dp?.currentFrame ?? null;
  const bFrame = algoStates.bt?.currentFrame ?? null;
  const cols = resolveColumns(gridLayout);

  return (
    <div className="ks-board">
      <div
        className="ks-grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        <GreedyPanel frame={gFrame} capacity={capacity} />
        <DPPanel frame={dFrame} items={items} capacity={capacity} />
        <BTPanel frame={bFrame} />
      </div>
      <Scoreboard algoStates={algoStates} items={items} capacity={capacity} />
    </div>
  );
}
