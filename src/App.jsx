import Sidebar from './components/Sidebar';
import CanvasBoard from './components/CanvasBoard';
import AnalyticsDashboard from './components/AnalyticsDashboard';

export default function App() {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Sidebar />
      </aside>
      <div className="app-main">
        <main className="app-canvas">
          <CanvasBoard />
        </main>
        <footer className="app-analytics">
          <AnalyticsDashboard />
        </footer>
      </div>
    </div>
  );
}
