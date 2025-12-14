import { useQuery } from '@tanstack/react-query';
import { GripVertical, TrendingUp, Target, Award, Zap, RefreshCw } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { analyticsAPI } from '../services/api';

export default function WeeklyProgressTile() {
  // Fetch real weekly analytics data
  const { data, isLoading } = useQuery({
    queryKey: ['weekly-analytics'],
    queryFn: analyticsAPI.getWeeklyAnalytics,
    refetchInterval: 60000, // Refresh every minute
  });

  const weeklyData = data?.weekly_data || [];
  const totals = data?.totals || {
    leetcode_this_week: 0,
    applications_this_week: 0,
    interviews_this_week: 0,
    response_rate: 0,
  };

  const stats = {
    leetcodeThisWeek: totals.leetcode_this_week,
    leetcodeChange: 0, // TODO: Calculate from previous week
    applicationsThisWeek: totals.applications_this_week,
    applicationsChange: 0,
    interviewsThisWeek: totals.interviews_this_week,
    interviewsChange: 0,
    averageResponseRate: totals.response_rate,
  };

  const StatCard = ({ icon: Icon, label, value, change, color }: any) => (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <div className={`w-8 h-8 bg-gradient-to-br ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div className={`text-xs font-medium ${change >= 0 ? 'text-green-400' : 'text-red-400'} flex items-center`}>
          <TrendingUp className={`w-3 h-3 mr-1 ${change < 0 ? 'rotate-180' : ''}`} />
          {change >= 0 ? '+' : ''}{change}
        </div>
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-gray-400">{label}</div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Weekly Progress</h3>
            <p className="text-xs text-gray-400">Your activity overview</p>
          </div>
        </div>
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={Target}
            label="LeetCode Problems"
            value={stats.leetcodeThisWeek}
            change={stats.leetcodeChange}
            color="from-green-400 to-emerald-600"
          />
          <StatCard
            icon={Zap}
            label="Applications"
            value={stats.applicationsThisWeek}
            change={stats.applicationsChange}
            color="from-purple-400 to-pink-600"
          />
          <StatCard
            icon={Award}
            label="Interviews"
            value={stats.interviewsThisWeek}
            change={stats.interviewsChange}
            color="from-yellow-400 to-orange-600"
          />
          <div className="glass rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-cyan-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{stats.averageResponseRate}%</div>
            <div className="text-xs text-gray-400">Response Rate</div>
          </div>
        </div>

        {/* Activity Chart - 26 Week View */}
        <div className="glass rounded-xl p-4">
          <h4 className="text-white font-semibold mb-4">Last 6 Months (Weekly)</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                dataKey="week"
                stroke="rgba(255,255,255,0.5)"
                style={{ fontSize: '10px' }}
                angle={-45}
                textAnchor="end"
                height={60}
                interval="preserveStartEnd"
              />
              <YAxis
                stroke="rgba(255,255,255,0.5)"
                style={{ fontSize: '12px' }}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgba(31, 41, 55, 0.9)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />
              <Bar dataKey="leetcode" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="applications" fill="#a855f7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="interviews" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-3 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-gray-400">LeetCode</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span className="text-gray-400">Applications</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span className="text-gray-400">Interviews</span>
            </div>
          </div>
        </div>

            {/* Insights */}
            <div className="glass rounded-xl p-4 bg-cyan-500/10 border border-cyan-500/20">
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-cyan-300 font-semibold text-sm mb-1">This Week's Summary</h4>
                  <p className="text-xs text-gray-300">
                    You solved {stats.leetcodeThisWeek} LeetCode problems and sent {stats.applicationsThisWeek} applications this week. {stats.interviewsThisWeek > 0 && `You have ${stats.interviewsThisWeek} interviews scheduled.`} Keep up the great work!
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
