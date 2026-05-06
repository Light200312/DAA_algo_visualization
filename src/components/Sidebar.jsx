import { MODULES, TOOLS } from '../lib/grid';
import { useAppContext } from '../context/AppContext';
import { useSortingContext } from '../context/SortingContext';
import { useKnapsackContext } from '../context/KnapsackContext';

function Card({ title, children, scrollable = false }) {
  return (
    <section className="sidebar-card">
      <h2 className="sidebar-card-title">{title}</h2>
      <div className={`sidebar-card-body ${scrollable ? 'sidebar-card-body--scrollable' : ''}`}>{children}</div>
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
    baseArray,
    customArrayInput,
    setCustomArrayInput,
    customArrayError,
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
    applyCustomArray,
    gridLayout,
    setGridLayout,
  } = useSortingContext();

  return (
    <>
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

      <Card title="Array" scrollable>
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
        <label className="sidebar-field-label" htmlFor="sorting-custom-array">
          Custom values
        </label>
        <textarea
          id="sorting-custom-array"
          value={customArrayInput}
          onChange={(e) => setCustomArrayInput(e.target.value)}
          placeholder={baseArray.join(', ')}
          className="sidebar-textarea"
          rows={4}
        />
        <div className="sidebar-inline-meta">
          <span>{baseArray.length} bars</span>
          <span>Comma or space separated</span>
        </div>
        {customArrayError && <div className="sidebar-error">{customArrayError}</div>}
        <button type="button" onClick={applyCustomArray} className="sidebar-btn" style={{ width: '100%' }}>
          Use Custom Array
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

// Knapsack-specific sidebar controls
function KnapsackControls() {
  const {
    preset,
    items,
    capacity,
    setCapacity,
    addItem,
    updateItem,
    removeItem,
    speed,
    setSpeed,
    isPlaying,
    gridLayout,
    setGridLayout,
    loadPreset,
    play,
    pause,
    reset,
    KNAPSACK_PRESETS,
  } = useKnapsackContext();

  return (
    <>
      <Card title="Preset" scrollable>
        <div className="ks-preset-grid">
          {Object.entries(KNAPSACK_PRESETS).map(([key, p]) => (
            <button
              key={key}
              type="button"
              onClick={() => loadPreset(key)}
              className={`ks-preset-btn ${preset === key ? 'ks-preset-btn--active' : ''}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </Card>

      <Card title="Capacity">
        <div className="ks-capacity-row">
          <label>Capacity</label>
          <input
            type="number"
            min="1"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="ks-capacity-input"
          />
        </div>
      </Card>

      <Card title="Layout" scrollable>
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

      <Card title="Items" scrollable>
        <button type="button" onClick={addItem} className="sidebar-btn" style={{ width: '100%' }}>
          + Add Item
        </button>
        <div className="ks-items-preview">
          {items.map((it, i) => (
            <div key={i} className="ks-item-editor">
              <div className="ks-item-editor-grid">
                <input
                  type="text"
                  value={it.name}
                  onChange={(e) => updateItem(i, 'name', e.target.value)}
                  className="ks-item-input ks-item-input--name"
                  placeholder={`Item ${i + 1}`}
                />
                <input
                  type="number"
                  min="1"
                  value={it.w}
                  onChange={(e) => updateItem(i, 'w', e.target.value)}
                  className="ks-item-input"
                  placeholder="W"
                />
                <input
                  type="number"
                  min="0"
                  value={it.v}
                  onChange={(e) => updateItem(i, 'v', e.target.value)}
                  className="ks-item-input"
                  placeholder="V"
                />
                <button
                  type="button"
                  onClick={() => removeItem(i)}
                  className="ks-item-remove"
                  disabled={items.length <= 1}
                  aria-label={`Remove ${it.name || `item ${i + 1}`}`}
                >
                  ×
                </button>
              </div>
              <div className="sidebar-inline-meta">
                <span>Item {i + 1}</span>
                <span>Ratio {(it.v / Math.max(it.w, 1)).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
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
      <div className="sidebar-scroll">
        {/* ── Sorting module controls ── */}
        {moduleMode === MODULES.SORTING && <SortingControls />}

        {/* ── Knapsack module controls ── */}
        {moduleMode === MODULES.KNAPSACK && <KnapsackControls />}

        {/* ── Pathfinding / TSP controls ── */}
        {moduleMode !== MODULES.SORTING && moduleMode !== MODULES.KNAPSACK && (
          <>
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
