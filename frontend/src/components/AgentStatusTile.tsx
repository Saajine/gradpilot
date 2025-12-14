import { GripVertical, Brain, Activity, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import { orchestrator } from '../services/agents';

export default function AgentStatusTile() {
  const agentStatus = orchestrator.getStatus();
  const agents = orchestrator.getAllAgents();

  const statusColors = {
    idle: 'text-gray-400',
    thinking: 'text-yellow-400',
    executing: 'text-blue-400',
    error: 'text-red-400',
  };

  const statusIcons = {
    idle: CheckCircle,
    thinking: Brain,
    executing: Zap,
    error: AlertCircle,
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="drag-handle flex items-center justify-between p-4 border-b border-white/10 cursor-move">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">AI Agents</h3>
            <p className="text-xs text-gray-400">
              {agents.filter((a) => a.status !== 'idle').length} active
            </p>
          </div>
        </div>
        <GripVertical className="w-5 h-5 text-gray-400" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Overview Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="glass rounded-xl p-3">
            <div className="text-2xl font-bold text-white">{agentStatus.totalAgents}</div>
            <div className="text-xs text-gray-400">Total Agents</div>
          </div>
          <div className="glass rounded-xl p-3">
            <div className="text-2xl font-bold text-white">{agentStatus.mcpTools}</div>
            <div className="text-xs text-gray-400">MCP Tools</div>
          </div>
        </div>

        {/* Agent List */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-300 mb-2">Active Agents</h4>
          {agents.map((agent) => {
            const StatusIcon = statusIcons[agent.status];
            return (
              <div
                key={agent.id}
                className={`glass rounded-xl p-4 transition-all ${
                  agent.status !== 'idle' ? 'glass-strong border border-blue-500/30' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <StatusIcon
                      className={`w-4 h-4 ${statusColors[agent.status]} ${
                        agent.status === 'thinking' || agent.status === 'executing'
                          ? 'animate-pulse'
                          : ''
                      }`}
                    />
                    <h5 className="text-white font-medium">{agent.name}</h5>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      agent.status === 'idle'
                        ? 'bg-gray-500/20 text-gray-400'
                        : 'bg-blue-500/20 text-blue-300'
                    }`}
                  >
                    {agent.status}
                  </span>
                </div>

                <p className="text-xs text-gray-400 mb-2">{agent.description}</p>

                {agent.lastAction && (
                  <div className="text-xs text-gray-500 bg-white/5 rounded px-2 py-1">
                    Last: {agent.lastAction}
                  </div>
                )}

                {agent.confidence && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-400">Confidence</span>
                      <span className="text-xs text-white">
                        {Math.round(agent.confidence * 100)}%
                      </span>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-400 to-emerald-600 transition-all"
                        style={{ width: `${agent.confidence * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Capabilities */}
                {agent.capabilities.length > 0 && (
                  <div className="mt-3 space-y-1">
                    <div className="text-xs text-gray-500 font-medium">Capabilities:</div>
                    {agent.capabilities.slice(0, 3).map((capability, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-xs">
                        <span className="text-blue-400">•</span>
                        <span className="text-gray-400">{capability.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* MCP Tools Info */}
        <div className="glass rounded-xl p-4 bg-cyan-500/10 border border-cyan-500/20">
          <div className="flex items-start space-x-3">
            <Brain className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-cyan-300 font-semibold text-sm mb-1">
                MCP Integration Active
              </h4>
              <p className="text-xs text-gray-300">
                Agents can access {agentStatus.mcpTools} specialized tools including LeetCode
                search, resume analysis, company research, and interview prep.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
