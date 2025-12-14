import { GripVertical, Zap, Code2, Mail, Target, Sparkles, CheckCircle, Loader2 } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { leetcodeAPI, tasksAPI, applicationsAPI } from '../services/api';
import { useState } from 'react';

const quickActions = [
  {
    id: 'sync-leetcode',
    icon: Code2,
    label: 'Sync LeetCode',
    description: 'Update your progress',
    color: 'from-green-400 to-emerald-600',
  },
  {
    id: 'daily-plan',
    icon: Target,
    label: 'Daily Plan',
    description: 'Generate AI tasks',
    color: 'from-blue-400 to-primary-600',
  },
  {
    id: 'check-emails',
    icon: Mail,
    label: 'Check Emails',
    description: 'Scan for OA deadlines',
    color: 'from-purple-400 to-pink-600',
  },
  {
    id: 'recommendations',
    icon: Sparkles,
    label: 'Get Recommendations',
    description: 'LeetCode suggestions',
    color: 'from-yellow-400 to-orange-600',
  },
];

export default function QuickActionsTile() {
  const [lastAction, setLastAction] = useState<string | null>(null);

  const syncLeetCodeMutation = useMutation({
    mutationFn: leetcodeAPI.syncProgress,
    onSuccess: () => setLastAction('LeetCode synced!'),
  });

  const generatePlanMutation = useMutation({
    mutationFn: tasksAPI.generateDailyPlan,
    onSuccess: () => setLastAction('Daily plan generated!'),
  });

  const scanEmailMutation = useMutation({
    mutationFn: applicationsAPI.scanEmail,
    onSuccess: (data) => {
      if (data.success) {
        setLastAction(`Found ${data.applications_found} applications, added ${data.new_applications} new!`);
      } else {
        setLastAction(data.message || 'Email scan failed. Check EMAIL_SETUP.md');
      }
    },
    onError: () => {
      setLastAction('Email scan failed. Check credentials in .env');
    },
  });

  const handleAction = async (actionId: string) => {
    setLastAction(null);

    switch (actionId) {
      case 'sync-leetcode':
        syncLeetCodeMutation.mutate();
        break;
      case 'daily-plan':
        generatePlanMutation.mutate();
        break;
      case 'check-emails':
        scanEmailMutation.mutate();
        break;
      case 'recommendations':
        setLastAction('Check the Study Plan tile!');
        break;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Quick Actions</h3>
            <p className="text-xs text-gray-400">Common tasks</p>
          </div>
        </div>
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-x-auto p-4">
        {lastAction && (
          <div className="mb-3 glass rounded-lg p-3 bg-green-500/10 border border-green-500/20 animate-slide-down">
            <div className="flex items-center space-x-2 text-green-400 text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>{lastAction}</span>
            </div>
          </div>
        )}
        <div className="flex gap-3 min-w-max">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const isLoading =
              (action.id === 'sync-leetcode' && syncLeetCodeMutation.isPending) ||
              (action.id === 'daily-plan' && generatePlanMutation.isPending) ||
              (action.id === 'check-emails' && scanEmailMutation.isPending);

            return (
              <button
                key={action.id}
                onClick={() => handleAction(action.id)}
                disabled={isLoading}
                className="glass-hover rounded-xl p-4 min-w-[180px] text-left transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div
                  className={`w-10 h-10 bg-gradient-to-br ${action.color} rounded-lg flex items-center justify-center mb-3 shadow-lg`}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  ) : (
                    <Icon className="w-5 h-5 text-white" />
                  )}
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">{action.label}</h4>
                <p className="text-xs text-gray-400">{action.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
