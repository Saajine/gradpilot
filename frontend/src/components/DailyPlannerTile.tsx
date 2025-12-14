import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksAPI } from '../services/api';
import { useAgent } from '../services/agents';
import { Calendar, GripVertical, Plus, CheckCircle2, Circle, Trash2, Sparkles, RefreshCw } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category: 'leetcode' | 'application' | 'interview' | 'study' | 'other';
  completed: boolean;
  estimatedMinutes: number;
  deadline?: string;
}

const PRIORITY_COLORS = {
  high: 'from-red-400 to-red-600',
  medium: 'from-yellow-400 to-orange-600',
  low: 'from-blue-400 to-blue-600',
};

const CATEGORY_ICONS = {
  leetcode: '💻',
  application: '📝',
  interview: '🎯',
  study: '📚',
  other: '📌',
};

export default function DailyPlannerTile() {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showAddTask, setShowAddTask] = useState(false);
  const queryClient = useQueryClient();

  // AI Agent Integration
  const { agent, execute, status: agentStatus } = useAgent('planner');

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['daily-tasks'],
    queryFn: tasksAPI.getTasks,
  });

  const generatePlanMutation = useMutation({
    mutationFn: tasksAPI.generateDailyPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-tasks'] });
    },
  });

  const toggleTaskMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      tasksAPI.updateTask(id, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-tasks'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id: string) => tasksAPI.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-tasks'] });
    },
  });

  const addTaskMutation = useMutation({
    mutationFn: (title: string) =>
      tasksAPI.createTask({
        title,
        priority: 'medium',
        category: 'other',
        estimatedMinutes: 30,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['daily-tasks'] });
      setNewTaskTitle('');
      setShowAddTask(false);
    },
  });

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTaskMutation.mutate(newTaskTitle);
  };

  const handleGeneratePlan = () => {
    generatePlanMutation.mutate();
  };

  const completedTasks = tasks.filter((t: Task) => t.completed).length;
  const totalTasks = tasks.length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-lg flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Daily Planner</h3>
            <p className="text-xs text-gray-400">
              {agentStatus === 'thinking' || agentStatus === 'executing' ? (
                <span className="text-indigo-400 flex items-center">
                  <span className="inline-block w-2 h-2 bg-indigo-400 rounded-full mr-1 animate-pulse" />
                  AI {agentStatus}...
                </span>
              ) : (
                `${completedTasks}/${totalTasks} tasks completed`
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleGeneratePlan}
            disabled={generatePlanMutation.isPending}
            className="p-2 glass-hover rounded-lg text-gray-400 hover:text-white transition-all group"
            title="AI Generate Plan"
          >
            <Sparkles className={`w-4 h-4 ${generatePlanMutation.isPending ? 'animate-pulse text-yellow-400' : 'group-hover:text-yellow-400'}`} />
          </button>
          <button
            onClick={() => setShowAddTask(!showAddTask)}
            className="p-2 glass-hover rounded-lg text-gray-400 hover:text-white transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Progress Bar */}
        <div className="glass rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Today's Progress</span>
            <span className="text-sm font-semibold text-white">{completionPercentage}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Add Task Form */}
        {showAddTask && (
          <form onSubmit={handleAddTask} className="glass rounded-xl p-4 animate-slide-down">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="What do you need to do?"
              className="w-full px-3 py-2 glass rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-3"
              autoFocus
            />
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={!newTaskTitle.trim() || addTaskMutation.isPending}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg font-medium disabled:opacity-50 hover:shadow-lg transition-all"
              >
                Add Task
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddTask(false);
                  setNewTaskTitle('');
                }}
                className="px-4 py-2 glass rounded-lg text-gray-400 hover:text-white transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin" />
          </div>
        )}

        {/* Task List */}
        {!isLoading && tasks.length === 0 ? (
          <div className="glass rounded-xl p-8 text-center">
            <Calendar className="w-12 h-12 text-indigo-400 mx-auto mb-3 opacity-50" />
            <p className="text-gray-400 mb-2">No tasks for today</p>
            <p className="text-sm text-gray-500">
              Click <Sparkles className="w-4 h-4 inline" /> to generate an AI plan or{' '}
              <Plus className="w-4 h-4 inline" /> to add manually
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task: Task) => (
              <div
                key={task.id}
                className={`glass rounded-xl p-4 transition-all hover:glass-strong ${
                  task.completed ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <button
                    onClick={() =>
                      toggleTaskMutation.mutate({ id: task.id, completed: !task.completed })
                    }
                    className="mt-0.5 flex-shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400 hover:text-indigo-400 transition-colors" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-lg">
                        {CATEGORY_ICONS[task.category as keyof typeof CATEGORY_ICONS]}
                      </span>
                      <h4
                        className={`text-sm font-medium ${
                          task.completed ? 'line-through text-gray-500' : 'text-white'
                        }`}
                      >
                        {task.title}
                      </h4>
                    </div>
                    {task.description && (
                      <p className="text-xs text-gray-400 mb-2">{task.description}</p>
                    )}
                    <div className="flex items-center space-x-2">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${
                          PRIORITY_COLORS[task.priority]
                        } text-white`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-xs text-gray-500">
                        ~{task.estimatedMinutes} min
                      </span>
                      {task.deadline && (
                        <span className="text-xs text-yellow-400">
                          Due: {new Date(task.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteTaskMutation.mutate(task.id)}
                    className="flex-shrink-0 p-1 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* AI Generation Status */}
        {generatePlanMutation.isPending && (
          <div className="glass rounded-xl p-4 bg-indigo-500/10 border border-indigo-500/20">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
              <span className="text-sm text-indigo-300">
                AI is analyzing your schedule and generating tasks...
              </span>
            </div>
          </div>
        )}

        {generatePlanMutation.isSuccess && (
          <div className="glass rounded-xl p-4 bg-green-500/10 border border-green-500/20 animate-slide-up">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="text-sm text-green-300">
                Daily plan generated based on your goals and deadlines!
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
