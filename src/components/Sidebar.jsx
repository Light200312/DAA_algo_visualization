import { MODULES, PATH_ALGOS, SORT_ALGOS, TOOLS, TSP_ALGOS } from '../lib/grid';
import { useAppContext } from '../context/AppContext';
import { useSortingContext } from '../context/SortingContext';
import { SORT_META } from '../lib/algorithms/sorting';

function Card({ title, children }) {
  return (
    <section className="sidebar-card">
      <h2 className="sidebar-card-title">{title}</h2>
      <div className="sidebar-card-body">{children}</div>
    </section>
  );
}

function ToolButton({ active, label, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`tool-btn ${active ? 'tool-btn--active' : ''}`}>
      {label}
    </button>
  );
}

// Sorting-specific sidebar controls
function SortingControls() {
  const {
    arraySize,
    enabledAlgos,
    setEnabledAlgos,
    isPlaying,
    speed,
    setSpeed,
    play,
    pause,
    reset,
    reshuffle,
    changeSize,
    gridLayout,
    setGridLayout,
  } = useSortingContext();

  return (
    <>
      <Card title="Algorithms">
        {Object.keys(SORT_META).map((key) => (
          <label key={key} className="algo-checkbox">
            <input
              type="checkbox"
              checked={enabledAlgos[key]}
              onChange={(e) =>
                setEnabledAlgos((prev) => ({ ...prev, [key]: e.target.checked }))
              }
            />
            <span className="algo-dot" style={{ background: SORT_META[key].color }} />
            {SORT_META[key].label}
          </label>
        ))}
      </Card>

      <Card title="Layout">
        <div className="layout-btn-group">
          {[
            { value: '1', label: '1 col' },
            { value: '2', label: '2 cols' },
            { value: '3', label: '3 cols' },
            { value: 'auto', label: 'Auto' },
          ].map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setGridLayout(value)}
              className={`layout-btn ${gridLayout === value ? 'layout-btn--active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Array">
        <label className="speed-label">
          Size: <span className="speed-value">{arraySize}</span>
        </label>
        <input
          type="range"
          min="20"
          max="120"
          step="10"
          value={arraySize}
          onChange={(e) => changeSize(Number(e.target.value))}
          className="speed-slider"
        />
        <button type="button" onClick={reshuffle} className="sidebar-btn" style={{ width: '100%' }}>
          🔀 Shuffle
        </button>
      </Card>

      <Card title="Playback">
        <div className="sidebar-btn-row">
          <button
            type="button"
            onClick={isPlaying ? pause : play}
            className="sidebar-btn sidebar-btn--accent"
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>
          <button type="button" onClick={reset} className="sidebar-btn">
            Reset
          </button>
        </div>
        <label className="speed-label">
          Speed: <span className="speed-value">{speed}x</span>
        </label>
        <input
          type="range"
          min="1"
          max="10"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="speed-slider"
        />
      </Card>
    </>
  );
}

export default function Sidebar() {
  const {
    moduleMode,
    setModuleMode,
    pathAlgorithms,
    setPathAlgorithms,
    tspAlgorithms,
    setTspAlgorithms,
    activeTool,
    setActiveTool,
    clearGrid,
    generateMaze,
    play,
    pause,
    stepForward,
    clearRun,
    speed,
    setSpeed,
    isPlaying,
    artifacts,
    nextPlacement,
  } = useAppContext();

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <p className="sidebar-tag">DAA Algorithm Visualization</p>
        <h1 className="sidebar-title">The Algorithmic Colosseum</h1>
        <p className="sidebar-subtitle">
          Compare algorithms on the exact same input — side by side.
        </p>
      </header>

      <div className="sidebar-scroll">
        <Card title="Module">
          <select
            value={moduleMode}
            onChange={(e) => setModuleMode(e.target.value)}
            className="sidebar-select"
          >
            <option value={MODULES.PATHFINDING}>Pathfinding (Start → End)</option>
            <option value={MODULES.TSP}>TSP (Collect Artifacts)</option>
            <option value={MODULES.SORTING}>Sorting Algorithms</option>
          </select>
        </Card>

        {/* ── Sorting module controls ── */}
        {moduleMode === MODULES.SORTING && <SortingControls />}

        {/* ── Pathfinding / TSP controls ── */}
        {moduleMode !== MODULES.SORTING && (
          <>
            <Card title="Algorithms">
              {moduleMode === MODULES.PATHFINDING ? (
                <>
                  <label className="algo-checkbox">
                    <input
                      type="checkbox"
                      checked={pathAlgorithms[PATH_ALGOS.DIJKSTRA]}
                      onChange={(e) =>
                        setPathAlgorithms((c) => ({ ...c, [PATH_ALGOS.DIJKSTRA]: e.target.checked }))
                      }
                    />
                    <span className="algo-dot" style={{ background: '#a855f7' }} />
                    Dijkstra
                  </label>
                  <label className="algo-checkbox">
                    <input
                      type="checkbox"
                      checked={pathAlgorithms[PATH_ALGOS.ASTAR]}
                      onChange={(e) =>
                        setPathAlgorithms((c) => ({ ...c, [PATH_ALGOS.ASTAR]: e.target.checked }))
                      }
                    />
                    <span className="algo-dot" style={{ background: '#38bdf8' }} />
                    A* Search
                  </label>
                  <label className="algo-checkbox">
                    <input
                      type="checkbox"
                      checked={pathAlgorithms[PATH_ALGOS.FLOYD]}
                      onChange={(e) =>
                        setPathAlgorithms((c) => ({ ...c, [PATH_ALGOS.FLOYD]: e.target.checked }))
                      }
                    />
                    <span className="algo-dot" style={{ background: '#3b82f6' }} />
                    Floyd-Warshall
                  </label>
                </>
              ) : (
                <>
                  <label className="algo-checkbox">
                    <input
                      type="checkbox"
                      checked={tspAlgorithms[TSP_ALGOS.GREEDY]}
                      onChange={(e) =>
                        setTspAlgorithms((c) => ({ ...c, [TSP_ALGOS.GREEDY]: e.target.checked }))
                      }
                    />
                    Greedy Nearest Neighbor
                  </label>
                  <label className="algo-checkbox">
                    <input
                      type="checkbox"
                      checked={tspAlgorithms[TSP_ALGOS.BACKTRACKING]}
                      onChange={(e) =>
                        setTspAlgorithms((c) => ({ ...c, [TSP_ALGOS.BACKTRACKING]: e.target.checked }))
                      }
                    />
                    Backtracking
                  </label>
                </>
              )}
            </Card>

            <Card title="Tools">
              <ToolButton active={activeTool === TOOLS.WALL} label="Draw Walls" onClick={() => setActiveTool(TOOLS.WALL)} />
              <ToolButton active={activeTool === TOOLS.ERASE} label="Erase" onClick={() => setActiveTool(TOOLS.ERASE)} />
              {moduleMode === MODULES.PATHFINDING ? (
                <ToolButton
                  active={activeTool === TOOLS.START_END}
                  label={`Place Start/End (${nextPlacement})`}
                  onClick={() => setActiveTool(TOOLS.START_END)}
                />
              ) : (
                <ToolButton
                  active={activeTool === TOOLS.ARTIFACT}
                  label={`Place Artifacts (${artifacts.length}/8)`}
                  onClick={() => setActiveTool(TOOLS.ARTIFACT)}
                />
              )}
              <div className="sidebar-btn-row">
                <button type="button" onClick={clearGrid} className="sidebar-btn">Clear Grid</button>
                <button type="button" onClick={generateMaze} className="sidebar-btn">Generate Maze</button>
              </div>
            </Card>

            <Card title="Playback">
              <div className="sidebar-btn-row">
                <button type="button" onClick={play} className="sidebar-btn sidebar-btn--accent">
                  {isPlaying ? 'Resume' : '▶ Play'}
                </button>
                <button type="button" onClick={pause} className="sidebar-btn">Pause</button>
              </div>
              <div className="sidebar-btn-row">
                <button type="button" onClick={stepForward} className="sidebar-btn">Step →</button>
                <button type="button" onClick={clearRun} className="sidebar-btn">Reset</button>
              </div>
              <label className="speed-label">
                Speed: <span className="speed-value">{speed}x</span>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="speed-slider"
              />
            </Card>
          </>
        )}
      </div>
    </aside>
  );
}
