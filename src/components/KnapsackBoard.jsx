import { useEffect, useRef, useState } from 'react';
import { useKnapsackContext } from '../context/KnapsackContext';

function resolveColumns(layout) {
  if (layout === '1') return 1;
  if (layout === '2') return 2;
  if (layout === '3') return 3;
  return 3;
}

function PanelShell({ titleColor, title, subtitle, badges, children, onExpand }) {
  return (
    <div className="ks-panel-shell">
      <div className="ks-panel-header">
        <div>
          <div className="ks-panel-title" style={{ color: titleColor }}>{title}</div>
          <div className="ks-panel-sub">{subtitle}</div>
        </div>
        <div className="ks-panel-header-actions">
          <div className="ks-complexity-badges">{badges}</div>
          {onExpand && (
            <button type="button" className="ks-expand-btn" onClick={onExpand}>
              Full View
            </button>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

// ─── Greedy Panel ─────────────────────────────────────────────────────────────
function GreedyPanel({ frame, capacity, onExpand }) {
  if (!frame) {
    return (
      <div className="ks-panel ks-panel--greedy">
        <PanelShell
          titleColor="#f5a623"
          title="Greedy"
          subtitle="Fractional · sort by v/w ratio"
          onExpand={onExpand}
          badges={[
            <span key="t" className="maze-complexity-badge">T: O(n log n)</span>,
            <span key="s" className="maze-complexity-badge">S: O(n)</span>,
          ]}
        >
          <div className="ks-idle">Press Play to start</div>
        </PanelShell>
      </div>
    );
  }

  const { sorted, currentIdx, takenItems, weight, value, log, phase } = frame;
  const fillPct = Math.min(100, (weight / capacity) * 100);

  return (
    <div className="ks-panel ks-panel--greedy">
      <PanelShell
        titleColor="#f5a623"
        title="Greedy"
        subtitle="Fractional · sort by v/w ratio"
        onExpand={onExpand}
        badges={[
          <span key="t" className="maze-complexity-badge">T: O(n log n)</span>,
          <span key="s" className="maze-complexity-badge">S: O(n)</span>,
          phase === 'done' ? <span key="d" className="metric-card-badge" style={{ background: 'rgba(245,166,35,0.15)', color: '#f5a623' }}>Done</span> : null,
        ].filter(Boolean)}
      >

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
      </PanelShell>
    </div>
  );
}

// ─── DP Panel ─────────────────────────────────────────────────────────────────
function DPPanel({ frame, items, capacity, onExpand }) {
  if (!frame) {
    return (
      <div className="ks-panel ks-panel--dp">
        <PanelShell
          titleColor="#4ecdc4"
          title="Dynamic Programming"
          subtitle="0/1 · bottom-up table O(n×W)"
          onExpand={onExpand}
          badges={[
            <span key="t" className="maze-complexity-badge">T: O(n×W)</span>,
            <span key="s" className="maze-complexity-badge">S: O(n×W)</span>,
          ]}
        >
          <div className="ks-idle">Press Play to start</div>
        </PanelShell>
      </div>
    );
  }

  const { table, activeCell, solutionCells, selectedItems, log, phase } = frame;
  const n = items.length;
  const W = capacity;

  const solutionSet = new Set((solutionCells ?? []).map((c) => `${c.i},${c.w}`));

  return (
    <div className="ks-panel ks-panel--dp">
      <PanelShell
        titleColor="#4ecdc4"
        title="Dynamic Programming"
        subtitle="0/1 · bottom-up table O(n×W)"
        onExpand={onExpand}
        badges={[
          <span key="t" className="maze-complexity-badge">T: O(n×W)</span>,
          <span key="s" className="maze-complexity-badge">S: O(n×W)</span>,
          phase === 'done' ? <span key="d" className="metric-card-badge" style={{ background: 'rgba(78,205,196,0.15)', color: '#4ecdc4' }}>Done</span> : null,
        ].filter(Boolean)}
      >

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
      </PanelShell>
    </div>
  );
}

// ─── Backtracking Tree Canvas ─────────────────────────────────────────────────
function BTTreeCanvas({ tree, activeNodeId, enlarged = false }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const draw = () => {
      const rect = container.getBoundingClientRect();
      const W = Math.max(Math.floor(rect.width), 320);
      const H = Math.max(Math.floor(rect.height), 240);
      const dpr = Math.max(window.devicePixelRatio || 1, 1.5);
      const ctx = canvas.getContext('2d');

      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0a0c0f';
      ctx.fillRect(0, 0, W, H);

      if (!tree || tree.length === 0) return;

      // Layout: group nodes by depth
      const byDepth = {};
      tree.forEach((node) => {
        if (!byDepth[node.depth]) byDepth[node.depth] = [];
        byDepth[node.depth].push(node);
      });

      const maxDepth = Math.max(...tree.map((n) => n.depth));
      const nodeRadius = enlarged
        ? Math.max(16, Math.min(28, Math.floor(Math.min(W, H) / 16)))
        : Math.max(10, Math.min(16, Math.floor(Math.min(W, H) / 22)));
      const topPadding = nodeRadius + 8;
      const bottomPadding = nodeRadius + 18;
      const levelH = Math.max(nodeRadius * 2.4, (H - topPadding - bottomPadding) / Math.max(maxDepth, 1));

      // Assign x positions per depth level
      const positions = {};
      Object.entries(byDepth).forEach(([depth, nodes]) => {
        const d = Number(depth);
        const y = topPadding + d * levelH;
        const spacing = W / (nodes.length + 1);
        nodes.forEach((node, i) => {
          positions[node.id] = { x: spacing * (i + 1), y };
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
        ctx.lineWidth = Math.max(1, nodeRadius / 10);
        ctx.stroke();
      });

      // Draw nodes
      tree.forEach((node) => {
        const pos = positions[node.id];
        if (!pos) return;

        const isActive = node.id === activeNodeId;
        const isBest = node.best;
        const isPruned = node.pruned;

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

        ctx.lineWidth = isActive || isBest ? (enlarged ? 3 : 2) : 1;
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isPruned ? '#ff4757' : isBest ? '#a78bfa' : isActive ? '#f5a623' : node.type === 'include' ? '#39d353' : '#6e7681';
        ctx.font = `${Math.max(enlarged ? 11 : 7, Math.floor(nodeRadius * (enlarged ? 0.72 : 0.58)))}px JetBrains Mono, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const labelLimit = enlarged ? 9 : nodeRadius >= 14 ? 6 : 4;
        const label = node.label.length > labelLimit ? `${node.label.slice(0, labelLimit - 1)}…` : node.label;
        ctx.fillText(label, pos.x, pos.y);

        if (node.value > 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.font = `${Math.max(enlarged ? 10 : 7, Math.floor(nodeRadius * (enlarged ? 0.58 : 0.48)))}px JetBrains Mono, monospace`;
          ctx.fillText(`v:${node.value}`, pos.x, pos.y + nodeRadius + Math.max(enlarged ? 12 : 8, nodeRadius * 0.7));
        }
      });
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(container);
    return () => observer.disconnect();
  }, [tree, activeNodeId]);

  return (
    <div ref={containerRef} className="ks-bt-canvas-inner">
      <canvas
        ref={canvasRef}
        className="ks-bt-canvas"
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}

// ─── Backtracking Panel ───────────────────────────────────────────────────────
function BTPanel({ frame, onExpand, enlarged = false }) {
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [frame?.log]);

  if (!frame) {
    return (
      <div className="ks-panel ks-panel--bt">
        <PanelShell
          titleColor="#a78bfa"
          title="Backtracking"
          subtitle="0/1 · prune + bound O(2ⁿ)"
          onExpand={onExpand}
          badges={[
            <span key="t" className="maze-complexity-badge">T: O(2ⁿ)</span>,
            <span key="s" className="maze-complexity-badge">S: O(n)</span>,
          ]}
        >
          <div className="ks-idle">Press Play to start</div>
        </PanelShell>
      </div>
    );
  }

  const { tree, bestValue, bestItems, log, phase, activeNodeId } = frame;

  // Count stats
  const pruned = (tree ?? []).filter((n) => n.pruned).length;
  const nodes = (tree ?? []).length;

  return (
    <div className="ks-panel ks-panel--bt">
      <PanelShell
        titleColor="#a78bfa"
        title="Backtracking"
        subtitle="0/1 · prune + bound O(2ⁿ)"
        onExpand={onExpand}
        badges={[
          <span key="t" className="maze-complexity-badge">T: O(2ⁿ)</span>,
          <span key="s" className="maze-complexity-badge">S: O(n)</span>,
          phase === 'done' ? <span key="d" className="metric-card-badge" style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa' }}>Done</span> : null,
        ].filter(Boolean)}
      >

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
        <BTTreeCanvas tree={tree} activeNodeId={activeNodeId} enlarged={enlarged} />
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
      </PanelShell>
    </div>
  );
}

function ExpandedPanelModal({ title, onClose, children }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="ks-modal-backdrop" onClick={onClose}>
      <div className="ks-modal" onClick={(event) => event.stopPropagation()}>
        <div className="ks-modal-header">
          <div className="ks-modal-title">{title}</div>
          <button type="button" className="ks-modal-close" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="ks-modal-body">{children}</div>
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
  const [expandedPanel, setExpandedPanel] = useState(null);

  const gFrame = algoStates.greedy?.currentFrame ?? null;
  const dFrame = algoStates.dp?.currentFrame ?? null;
  const bFrame = algoStates.bt?.currentFrame ?? null;
  const cols = resolveColumns(gridLayout);

  const expandedContent = expandedPanel === 'greedy'
    ? <GreedyPanel frame={gFrame} capacity={capacity} />
    : expandedPanel === 'dp'
      ? <DPPanel frame={dFrame} items={items} capacity={capacity} />
      : expandedPanel === 'bt'
        ? <BTPanel frame={bFrame} enlarged />
        : null;

  return (
    <>
      <div className="ks-board">
        <div
          className="ks-grid"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          <GreedyPanel frame={gFrame} capacity={capacity} onExpand={() => setExpandedPanel('greedy')} />
          <DPPanel frame={dFrame} items={items} capacity={capacity} onExpand={() => setExpandedPanel('dp')} />
          <BTPanel frame={bFrame} onExpand={() => setExpandedPanel('bt')} />
        </div>
        <Scoreboard algoStates={algoStates} items={items} capacity={capacity} />
      </div>
      {expandedPanel && (
        <ExpandedPanelModal
          title={
            expandedPanel === 'greedy'
              ? 'Greedy Full View'
              : expandedPanel === 'dp'
                ? 'Dynamic Programming Full View'
                : 'Backtracking Full View'
          }
          onClose={() => setExpandedPanel(null)}
        >
          {expandedContent}
        </ExpandedPanelModal>
      )}
    </>
  );
}
