import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { leetcodeAPI } from '../services/api';
import { Code2, GripVertical, RefreshCw, TrendingUp, Award } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const DIFFICULTY_COLORS = {
  Easy: '#10b981',
  Medium: '#f59e0b',
  Hard: '#ef4444',
  Unknown: '#6b7280',
};

export default function LeetCodeStatsTile() {
  const queryClient = useQueryClient();

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['leetcode-stats'],
    queryFn: leetcodeAPI.getStats,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const syncMutation = useMutation({
    mutationFn: leetcodeAPI.sync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leetcode-stats'] });
    },
  });

  const handleSync = () => {
    syncMutation.mutate();
  };

  const chartData = stats
    ? Object.entries(stats.by_difficulty)
        .filter(([_, count]) => count > 0)
        .map(([difficulty, count]) => ({
          name: difficulty,
          value: count,
          color: DIFFICULTY_COLORS[difficulty as keyof typeof DIFFICULTY_COLORS] || DIFFICULTY_COLORS.Unknown,
        }))
    : [];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg flex items-center justify-center">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">LeetCode Stats</h3>
            <p className="text-xs text-gray-400">Track your progress</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleSync}
            disabled={syncMutation.isPending}
            className="p-2 glass-hover rounded-lg text-gray-400 hover:text-white transition-all"
            title="Sync with LeetCode"
          >
            <RefreshCw className={`w-4 h-4 ${syncMutation.isPending ? 'animate-spin' : ''}`} />
          </button>
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-red-400 text-sm">
            Error loading stats. Make sure backend is running.
          </div>
        ) : stats ? (
          <div className="space-y-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="glass rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">Total Solved</span>
                  <TrendingUp className="w-4 h-4 text-primary-400" />
                </div>
                <div className="text-3xl font-bold text-white">{stats.solved}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {stats.total_attempts} attempts
                </div>
              </div>

              <div className="glass rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">Success Rate</span>
                  <Award className="w-4 h-4 text-yellow-400" />
                </div>
                <div className="text-3xl font-bold text-white">
                  {stats.total_attempts > 0
                    ? Math.round((stats.solved / stats.total_attempts) * 100)
                    : 0}
                  %
                </div>
                <div className="text-xs text-gray-500 mt-1">completion</div>
              </div>
            </div>

            {/* Difficulty Breakdown Chart */}
            {chartData.length > 0 && (
              <div className="glass rounded-xl p-4">
                <h4 className="text-white font-semibold mb-3">By Difficulty</h4>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(31, 41, 55, 0.9)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px',
                        color: '#fff',
                      }}
                    />
                    <Legend
                      iconType="circle"
                      wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Recent Problems */}
            {stats.recent_problems.length > 0 && (
              <div className="glass rounded-xl p-4">
                <h4 className="text-white font-semibold mb-3">Recent Problems</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {stats.recent_problems.slice(0, 5).map((problem, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white truncate">{problem.title}</div>
                        <div className="text-xs text-gray-500">{problem.status}</div>
                      </div>
                      <span
                        className="text-xs px-2 py-1 rounded-full"
                        style={{
                          backgroundColor: `${
                            DIFFICULTY_COLORS[problem.difficulty as keyof typeof DIFFICULTY_COLORS] || DIFFICULTY_COLORS.Unknown
                          }20`,
                          color:
                            DIFFICULTY_COLORS[problem.difficulty as keyof typeof DIFFICULTY_COLORS] || DIFFICULTY_COLORS.Unknown,
                        }}
                      >
                        {problem.difficulty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sync Status */}
            {syncMutation.isSuccess && (
              <div className="glass rounded-xl p-3 bg-green-500/10 border border-green-500/20">
                <div className="text-sm text-green-400">
                  Synced {syncMutation.data.problems_synced} new problems!
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
