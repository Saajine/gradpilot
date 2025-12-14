import { useState } from 'react';
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-grid-layout/css/styles.css';
import ChatTile from './components/ChatTile';
import LeetCodeStatsTile from './components/LeetCodeStatsTile';
import ApplicationsTile from './components/ApplicationsTile';
import QuickActionsTile from './components/QuickActionsTile';
import DailyPlannerTile from './components/DailyPlannerTile';
import FocusTimerTile from './components/FocusTimerTile';
import WeeklyProgressTile from './components/WeeklyProgressTile';
import StudyPlanTile from './components/StudyPlanTile';
import AgentStatusTile from './components/AgentStatusTile';
import { LayoutGrid, Maximize2, Minimize2 } from 'lucide-react';

// Define tile layouts - Optimized spacing for all tiles
const DEFAULT_LAYOUT = [
  { i: 'chat', x: 0, y: 0, w: 4, h: 14, minW: 3, minH: 10 },
  { i: 'dailyplanner', x: 4, y: 0, w: 4, h: 14, minW: 3, minH: 10 },
  { i: 'agentstatus', x: 8, y: 0, w: 4, h: 7, minW: 3, minH: 6 },
  { i: 'focustimer', x: 8, y: 7, w: 4, h: 7, minW: 3, minH: 5 },
  { i: 'leetcode', x: 0, y: 14, w: 4, h: 8, minW: 3, minH: 6 },
  { i: 'studyplan', x: 4, y: 14, w: 4, h: 12, minW: 3, minH: 8 },
  { i: 'progress', x: 8, y: 14, w: 4, h: 12, minW: 3, minH: 8 },
  { i: 'applications', x: 0, y: 26, w: 6, h: 8, minW: 4, minH: 6 },
  { i: 'quickactions', x: 6, y: 26, w: 6, h: 4, minW: 4, minH: 3 },
];

function App() {
  const [layout, setLayout] = useState(DEFAULT_LAYOUT);
  const [isMaximized, setIsMaximized] = useState(false);

  const onLayoutChange = (newLayout: any) => {
    setLayout(newLayout);
  };

  const resetLayout = () => {
    setLayout(DEFAULT_LAYOUT);
  };

  const toggleMaximize = () => {
    setIsMaximized(!isMaximized);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
      {/* Header */}
      <header className="glass-strong border-b border-white/10 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
                <LayoutGrid className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Saajine's Performance Optimizer</h1>
                <p className="text-sm text-gray-400">AI-Powered Career Acceleration Platform</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={resetLayout}
                className="px-4 py-2 glass hover:glass-strong rounded-lg text-sm text-white transition-all"
              >
                Reset Layout
              </button>
              <button
                onClick={toggleMaximize}
                className="p-2 glass hover:glass-strong rounded-lg text-white transition-all"
                title={isMaximized ? "Exit fullscreen" : "Fullscreen"}
              >
                {isMaximized ? (
                  <Minimize2 className="w-5 h-5" />
                ) : (
                  <Maximize2 className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Grid Layout */}
      <main className={`container mx-auto px-6 py-6 ${isMaximized ? 'h-[calc(100vh-80px)]' : ''}`}>
        <GridLayout
          className="layout"
          layout={layout}
          onLayoutChange={onLayoutChange}
          cols={12}
          rowHeight={50}
          width={1400}
          isDraggable={true}
          isResizable={true}
          compactType="vertical"
          preventCollision={false}
          draggableHandle=".drag-handle"
        >
          <div key="chat" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in">
            <ChatTile />
          </div>

          <div key="dailyplanner" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.05s' }}>
            <DailyPlannerTile />
          </div>

          <div key="agentstatus" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <AgentStatusTile />
          </div>

          <div key="leetcode" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.15s' }}>
            <LeetCodeStatsTile />
          </div>

          <div key="focustimer" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.15s' }}>
            <FocusTimerTile />
          </div>

          <div key="studyplan" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <StudyPlanTile />
          </div>

          <div key="progress" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.25s' }}>
            <WeeklyProgressTile />
          </div>

          <div key="applications" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <ApplicationsTile />
          </div>

          <div key="quickactions" className="glass-strong rounded-2xl overflow-hidden shadow-2xl animate-fade-in" style={{ animationDelay: '0.35s' }}>
            <QuickActionsTile />
          </div>
        </GridLayout>
      </main>

      {/* Footer */}
      <footer className="glass-strong border-t border-white/10 mt-8">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <p>Built with React, TypeScript, and Tailwind CSS</p>
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span>Backend Online</span>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
