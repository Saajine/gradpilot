import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { GripVertical, BookOpen, Sparkles, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { chatAPI } from '../services/api';

interface StudyTopic {
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  problems: string[];
  estimatedHours: number;
  completed: boolean;
}

export default function StudyPlanTile() {
  const [goal, setGoal] = useState('');
  const [timeframe, setTimeframe] = useState('2 weeks');
  const [studyPlan, setStudyPlan] = useState<StudyTopic[]>([]);
  const [showGenerator, setShowGenerator] = useState(true);

  const generatePlanMutation = useMutation({
    mutationFn: (prompt: string) => chatAPI.sendMessage({ message: prompt }),
    onSuccess: (data) => {
      // Parse AI response into structured plan
      // For now, create a sample plan
      const samplePlan: StudyTopic[] = [
        {
          topic: 'Arrays & Hashing',
          difficulty: 'Easy',
          problems: ['Two Sum', 'Contains Duplicate', 'Valid Anagram'],
          estimatedHours: 4,
          completed: false,
        },
        {
          topic: 'Two Pointers',
          difficulty: 'Medium',
          problems: ['Valid Palindrome', 'Container With Most Water', '3Sum'],
          estimatedHours: 6,
          completed: false,
        },
        {
          topic: 'Sliding Window',
          difficulty: 'Medium',
          problems: ['Best Time to Buy and Sell Stock', 'Longest Substring Without Repeating'],
          estimatedHours: 5,
          completed: false,
        },
        {
          topic: 'Stack',
          difficulty: 'Medium',
          problems: ['Valid Parentheses', 'Min Stack', 'Evaluate Reverse Polish Notation'],
          estimatedHours: 5,
          completed: false,
        },
        {
          topic: 'Binary Search',
          difficulty: 'Medium',
          problems: ['Binary Search', 'Search in Rotated Sorted Array', 'Find Minimum'],
          estimatedHours: 6,
          completed: false,
        },
        {
          topic: 'Trees',
          difficulty: 'Hard',
          problems: ['Invert Binary Tree', 'Maximum Depth', 'Lowest Common Ancestor'],
          estimatedHours: 8,
          completed: false,
        },
        {
          topic: 'Dynamic Programming',
          difficulty: 'Hard',
          problems: ['Climbing Stairs', 'House Robber', 'Longest Increasing Subsequence'],
          estimatedHours: 10,
          completed: false,
        },
      ];
      setStudyPlan(samplePlan);
      setShowGenerator(false);
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;

    const prompt = `Create a detailed LeetCode study plan for: ${goal}. Timeframe: ${timeframe}. Include topics, difficulty progression, and specific problems to practice.`;
    generatePlanMutation.mutate(prompt);
  };

  const toggleTopic = (index: number) => {
    setStudyPlan((prev) =>
      prev.map((topic, i) =>
        i === index ? { ...topic, completed: !topic.completed } : topic
      )
    );
  };

  const completedTopics = studyPlan.filter((t) => t.completed).length;
  const totalHours = studyPlan.reduce((sum, t) => sum + t.estimatedHours, 0);
  const completedHours = studyPlan
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.estimatedHours, 0);

  const difficultyColor = {
    Easy: 'from-green-400 to-emerald-600',
    Medium: 'from-yellow-400 to-orange-600',
    Hard: 'from-red-400 to-red-600',
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-rose-600 rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Study Plan</h3>
            <p className="text-xs text-gray-400">
              {studyPlan.length > 0
                ? `${completedTopics}/${studyPlan.length} topics`
                : 'AI-powered roadmap'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {studyPlan.length > 0 && (
            <button
              onClick={() => setShowGenerator(true)}
              className="p-2 glass-hover rounded-lg text-gray-400 hover:text-white transition-all"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          )}
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {showGenerator || studyPlan.length === 0 ? (
          /* Generator Form */
          <div className="space-y-4">
            <div className="glass rounded-xl p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Sparkles className="w-5 h-5 text-pink-400" />
                <h4 className="text-white font-semibold">Generate Study Plan</h4>
              </div>

              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    What's your goal?
                  </label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g., FAANG interview prep, Master DP, etc."
                    className="w-full px-4 py-3 glass rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Timeframe</label>
                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="w-full px-4 py-3 glass rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    <option value="1 week">1 Week</option>
                    <option value="2 weeks">2 Weeks</option>
                    <option value="1 month">1 Month</option>
                    <option value="2 months">2 Months</option>
                    <option value="3 months">3 Months</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={!goal.trim() || generatePlanMutation.isPending}
                  className="w-full px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-xl font-medium disabled:opacity-50 hover:shadow-lg hover:shadow-pink-500/30 transition-all flex items-center justify-center space-x-2"
                >
                  {generatePlanMutation.isPending ? (
                    <>
                      <Sparkles className="w-5 h-5 animate-pulse" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Generate Plan</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Sample Plans */}
            <div className="space-y-2">
              <h5 className="text-sm text-gray-400 mb-2">Quick Start Templates</h5>
              {['FAANG Interview Prep', 'Master Dynamic Programming', 'System Design Basics'].map(
                (template) => (
                  <button
                    key={template}
                    onClick={() => setGoal(template)}
                    className="w-full px-4 py-3 glass-hover rounded-xl text-left text-white text-sm hover:text-pink-400 transition-all flex items-center justify-between"
                  >
                    <span>{template}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )
              )}
            </div>
          </div>
        ) : (
          /* Study Plan Display */
          <div className="space-y-4">
            {/* Progress Overview */}
            <div className="glass rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-2xl font-bold text-white">
                    {Math.round((completedTopics / studyPlan.length) * 100)}%
                  </div>
                  <div className="text-xs text-gray-400">Complete</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-white">
                    {completedHours}/{totalHours}h
                  </div>
                  <div className="text-xs text-gray-400">Study Time</div>
                </div>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 to-rose-600 transition-all duration-500"
                  style={{
                    width: `${(completedTopics / studyPlan.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Topic List */}
            <div className="space-y-2">
              {studyPlan.map((topic, index) => (
                <div
                  key={index}
                  className={`glass rounded-xl p-4 transition-all ${
                    topic.completed ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <button
                      onClick={() => toggleTopic(index)}
                      className="mt-0.5 flex-shrink-0"
                    >
                      {topic.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400 hover:text-pink-400 transition-colors" />
                      )}
                    </button>

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4
                          className={`font-semibold ${
                            topic.completed ? 'line-through text-gray-500' : 'text-white'
                          }`}
                        >
                          {topic.topic}
                        </h4>
                        <span
                          className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${
                            difficultyColor[topic.difficulty]
                          } text-white`}
                        >
                          {topic.difficulty}
                        </span>
                      </div>

                      <div className="space-y-1 mb-2">
                        {topic.problems.map((problem, pIndex) => (
                          <div key={pIndex} className="text-xs text-gray-400 flex items-center">
                            <ChevronRight className="w-3 h-3 mr-1" />
                            {problem}
                          </div>
                        ))}
                      </div>

                      <div className="text-xs text-gray-500">
                        Est. time: {topic.estimatedHours} hours
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
