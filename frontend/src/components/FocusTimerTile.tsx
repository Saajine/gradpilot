import { useState, useEffect, useRef } from 'react';
import { Timer, GripVertical, Play, Pause, RotateCcw, Coffee, Target } from 'lucide-react';

type TimerMode = 'focus' | 'break' | 'longBreak';

const TIMER_PRESETS = {
  focus: 25 * 60, // 25 minutes
  break: 5 * 60, // 5 minutes
  longBreak: 15 * 60, // 15 minutes
};

export default function FocusTimerTile() {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(TIMER_PRESETS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [pomodorosCompleted, setPomodorosCompleted] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);

    // Play notification sound
    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
    }

    // Send browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('GradPilot Timer', {
        body: mode === 'focus'
          ? '🎉 Focus session complete! Time for a break.'
          : '✨ Break over! Ready to focus?',
        icon: '/vite.svg',
      });
    }

    if (mode === 'focus') {
      setPomodorosCompleted((prev) => prev + 1);
      const newMode = (pomodorosCompleted + 1) % 4 === 0 ? 'longBreak' : 'break';
      setMode(newMode);
      setTimeLeft(TIMER_PRESETS[newMode]);
    } else {
      setMode('focus');
      setTimeLeft(TIMER_PRESETS.focus);
    }
  };

  const toggleTimer = () => {
    if (!isRunning && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_PRESETS[mode]);
  };

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    setTimeLeft(TIMER_PRESETS[newMode]);
    setIsRunning(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((TIMER_PRESETS[mode] - timeLeft) / TIMER_PRESETS[mode]) * 100;

  const getModeColor = () => {
    switch (mode) {
      case 'focus':
        return 'from-red-400 to-red-600';
      case 'break':
        return 'from-green-400 to-emerald-600';
      case 'longBreak':
        return 'from-blue-400 to-cyan-600';
    }
  };

  const getModeIcon = () => {
    switch (mode) {
      case 'focus':
        return <Target className="w-5 h-5 text-white" />;
      case 'break':
      case 'longBreak':
        return <Coffee className="w-5 h-5 text-white" />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Hidden audio element for notification */}
      <audio ref={audioRef} src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFA==" />

      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className={`w-8 h-8 bg-gradient-to-br ${getModeColor()} rounded-lg flex items-center justify-center`}>
            {getModeIcon()}
          </div>
          <div>
            <h3 className="text-white font-semibold">Focus Timer</h3>
            <p className="text-xs text-gray-400">{pomodorosCompleted} pomodoros today</p>
          </div>
        </div>
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {/* Mode Selector */}
          <div className="flex gap-2">
            <button
              onClick={() => switchMode('focus')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'focus'
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg'
                  : 'glass text-gray-400 hover:text-white'
              }`}
            >
              <Target className="w-4 h-4 inline mr-1" />
              Focus
            </button>
            <button
              onClick={() => switchMode('break')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'break'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                  : 'glass text-gray-400 hover:text-white'
              }`}
            >
              <Coffee className="w-4 h-4 inline mr-1" />
              Break
            </button>
            <button
              onClick={() => switchMode('longBreak')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === 'longBreak'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg'
                  : 'glass text-gray-400 hover:text-white'
              }`}
            >
              Long Break
            </button>
          </div>

          {/* Timer Display */}
          <div className="glass rounded-2xl p-8">
            <div className="relative">
              {/* Circular Progress */}
              <svg className="w-full h-full" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r="90"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="8"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="90"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 90}`}
                  strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`}
                  transform="rotate(-90 100 100)"
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    {mode === 'focus' && (
                      <>
                        <stop offset="0%" stopColor="#f87171" />
                        <stop offset="100%" stopColor="#dc2626" />
                      </>
                    )}
                    {mode === 'break' && (
                      <>
                        <stop offset="0%" stopColor="#34d399" />
                        <stop offset="100%" stopColor="#059669" />
                      </>
                    )}
                    {mode === 'longBreak' && (
                      <>
                        <stop offset="0%" stopColor="#60a5fa" />
                        <stop offset="100%" stopColor="#0891b2" />
                      </>
                    )}
                  </linearGradient>
                </defs>
              </svg>

              {/* Time Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-5xl font-bold text-white mb-2">{formatTime(timeLeft)}</div>
                <div className="text-sm text-gray-400 capitalize">{mode} Mode</div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-3 mt-6">
              <button
                onClick={toggleTimer}
                className={`p-4 rounded-full bg-gradient-to-r ${getModeColor()} text-white shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95`}
              >
                {isRunning ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5" />
                )}
              </button>
              <button
                onClick={resetTimer}
                className="p-4 rounded-full glass-strong text-gray-400 hover:text-white transition-all hover:scale-105 active:scale-95"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="glass rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-white">{pomodorosCompleted}</div>
              <div className="text-xs text-gray-400">Completed</div>
            </div>
            <div className="glass rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-white">
                {Math.floor((pomodorosCompleted * 25) / 60)}h {(pomodorosCompleted * 25) % 60}m
              </div>
              <div className="text-xs text-gray-400">Focus Time</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
