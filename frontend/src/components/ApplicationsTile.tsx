import { useQuery } from '@tanstack/react-query';
import { applicationsAPI } from '../services/api';
import { Briefcase, GripVertical, Plus } from 'lucide-react';

export default function ApplicationsTile() {
  const { data, isLoading } = useQuery({
    queryKey: ['applications'],
    queryFn: applicationsAPI.getApplications,
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-600 rounded-lg flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Job Applications</h3>
            <p className="text-xs text-gray-400">Track your progress</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 glass-hover rounded-lg text-gray-400 hover:text-white transition-all">
            <Plus className="w-4 h-4" />
          </button>
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Status Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="glass rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Applied</div>
                <div className="text-2xl font-bold text-white">
                  {data?.by_status?.applied || 0}
                </div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Interviewing</div>
                <div className="text-2xl font-bold text-yellow-400">
                  {data?.by_status?.interviewing || 0}
                </div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Offers</div>
                <div className="text-2xl font-bold text-green-400">
                  {data?.by_status?.offer || 0}
                </div>
              </div>
              <div className="glass rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Rejected</div>
                <div className="text-2xl font-bold text-red-400">
                  {data?.by_status?.rejected || 0}
                </div>
              </div>
            </div>

            {/* Coming Soon Message */}
            <div className="glass rounded-xl p-6 text-center">
              <div className="text-primary-400 mb-2">
                <Briefcase className="w-12 h-12 mx-auto" />
              </div>
              <h4 className="text-white font-semibold mb-2">Coming Soon!</h4>
              <p className="text-sm text-gray-400">
                Job application tracking with Kanban board, status updates, and deadline
                reminders.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
