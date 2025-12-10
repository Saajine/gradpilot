# AI Agents & MCP Integration Guide

## Overview

GradPilot now features a **powerful AI Agent system** with **Model Context Protocol (MCP) integration**. This enables autonomous AI agents to work together, execute tasks, and access specialized tools to help you with your job search.

---

## What Are AI Agents?

AI agents are specialized autonomous assistants that can:
- **Execute tasks independently** without constant user input
- **Use MCP tools** to access external resources (LeetCode API, resume analysis, etc.)
- **Coordinate with other agents** to solve complex problems
- **Learn from your behavior** to provide better recommendations

---

## Available Agents

GradPilot includes **5 specialized AI agents**:

### 1. **Planner Agent** 🗓️
**Type:** `planner`
**Purpose:** Daily task prioritization and schedule optimization

**Capabilities:**
- `prioritize_tasks` - Analyze and prioritize tasks based on deadlines and importance
- `estimate_time` - Estimate time needed for tasks using historical data
- `detect_conflicts` - Identify scheduling conflicts and suggest resolutions

**How to Use:**
```typescript
const { agent, execute, status } = useAgent('planner');

// Generate daily plan
await execute('generate an optimized daily plan', {
  leetcodeGoal: 3,
  applications: [...],
  interviews: [...]
});
```

**Where It's Used:**
- Daily Planner Tile (AI task generation with ✨ sparkles icon)

---

### 2. **Coach Agent** 💻
**Type:** `coach`
**Purpose:** LeetCode study guidance and problem recommendations

**Capabilities:**
- `recommend_problems` - Recommend next problems based on your progress
- `identify_patterns` - Identify algorithm patterns you need to practice
- `create_study_path` - Create customized study paths for interview prep

**How to Use:**
```typescript
const coachAgent = orchestrator.getAgent('coach');

// Get problem recommendations
await coachAgent.recommendNextProblems(history, 'FAANG prep');

// Explain algorithm pattern
await coachAgent.explainPattern('Maximum Subarray');
```

**Where It's Used:**
- Study Plan Tile (AI-generated learning roadmaps)
- Chat Tile (LeetCode recommendations)

---

### 3. **Recruiter Agent** 📝
**Type:** `recruiter`
**Purpose:** Job application assistance and resume optimization

**Capabilities:**
- `tailor_resume` - Tailor your resume for specific job postings (uses MCP `analyze_resume` tool)
- `draft_cover_letter` - Generate personalized cover letters
- `suggest_companies` - Suggest companies based on your skills and interests

**How to Use:**
```typescript
const recruiterAgent = orchestrator.getAgent('recruiter');

// Tailor resume for a job
await recruiterAgent.tailorResume(resumeText, jobDescription);
```

**MCP Tools Used:**
- `analyze_resume` - Analyzes resume and suggests improvements

---

### 4. **Researcher Agent** 🔍
**Type:** `researcher`
**Purpose:** Company and technology research

**Capabilities:**
- `company_research` - Deep dive into company culture and engineering practices
- `tech_stack_analysis` - Analyze and explain tech stacks
- `interview_prep` - Research company-specific interview processes

**How to Use:**
```typescript
const researcherAgent = orchestrator.getAgent('researcher');

// Research a company
await researcherAgent.researchCompany('Google');
```

**MCP Tools Used:**
- `research_company` - Research company culture, tech stack, and interview process
- `generate_interview_questions` - Generate practice interview questions

---

### 5. **Analyzer Agent** 📊
**Type:** `analyzer`
**Purpose:** Progress analytics and insights

**Capabilities:**
- `trend_analysis` - Identify trends in your job search progress
- `performance_insights` - Provide insights on your LeetCode performance
- `predict_outcomes` - Predict application success rates

**How to Use:**
```typescript
const analyzerAgent = orchestrator.getAgent('analyzer');

// Analyze weekly progress
await analyzerAgent.analyzeWeeklyProgress(weeklyData);
```

**Where It's Used:**
- Weekly Progress Tile (AI-powered insights)

---

## MCP (Model Context Protocol)

### What is MCP?

MCP is a framework that allows AI agents to access **tools** and **resources** in a standardized way. Think of it as a "plugin system" for AI agents.

### Built-in MCP Tools

#### 1. `search_leetcode`
**Description:** Search for LeetCode problems by topic, difficulty, or company

**Parameters:**
```typescript
{
  query: string;          // Search query
  difficulty: 'easy' | 'medium' | 'hard';
  company: string;        // e.g., "Google", "Facebook"
}
```

**Example:**
```typescript
const result = await mcpClient.executeTool('search_leetcode', {
  query: 'arrays',
  difficulty: 'medium',
  company: 'Google'
});
```

---

#### 2. `analyze_resume`
**Description:** Analyze resume and suggest improvements

**Parameters:**
```typescript
{
  resume_text: string;      // Your resume content
  job_description: string;  // Target job description
}
```

**Example:**
```typescript
const analysis = await mcpClient.executeTool('analyze_resume', {
  resume_text: 'My resume...',
  job_description: 'Software Engineer at Google...'
});
```

---

#### 3. `research_company`
**Description:** Research company culture, tech stack, and interview process

**Parameters:**
```typescript
{
  company_name: string;
  focus: 'culture' | 'tech_stack' | 'interview' | 'all';
}
```

**Example:**
```typescript
const research = await mcpClient.executeTool('research_company', {
  company_name: 'Netflix',
  focus: 'all'
});
```

---

#### 4. `generate_interview_questions`
**Description:** Generate practice interview questions for a role

**Parameters:**
```typescript
{
  role: string;           // e.g., "Software Engineer"
  company: string;        // e.g., "Amazon"
  question_type: 'behavioral' | 'technical' | 'system_design';
}
```

**Example:**
```typescript
const questions = await mcpClient.executeTool('generate_interview_questions', {
  role: 'Senior SWE',
  company: 'Amazon',
  question_type: 'behavioral'
});
```

---

## Agent Orchestrator

The **Agent Orchestrator** coordinates multiple agents to work together on complex tasks.

### How It Works

1. **Task Analysis:** Determines which agents are needed for a task
2. **Parallel Execution:** Runs multiple agents simultaneously
3. **Result Aggregation:** Combines results from all agents

### Example: Multi-Agent Task

```typescript
import { orchestrator } from './services/agents';

// Execute a complex task with multiple agents
const result = await orchestrator.executeTask(
  'Create a comprehensive FAANG interview prep plan',
  {
    currentSkills: ['JavaScript', 'React'],
    targetCompanies: ['Google', 'Meta'],
    timeframe: '3 months'
  }
);

console.log(result);
// {
//   task: "Create a comprehensive FAANG interview prep plan",
//   agents: ['planner', 'coach', 'researcher'],
//   results: [...],
//   timestamp: "2024-01-15T10:30:00Z"
// }
```

### Smart Agent Selection

The orchestrator automatically selects agents based on keywords in your task:

| Keywords | Agent Selected |
|----------|---------------|
| plan, prioritize | Planner |
| leetcode, problem, algorithm | Coach |
| resume, application, cover letter | Recruiter |
| company, research, culture | Researcher |
| progress, analytics, insights | Analyzer |

---

## Using Agents in React Components

### React Hooks

#### `useAgent(type: AgentType)`

Get access to a specific agent in your component.

```typescript
import { useAgent } from '../services/agents';

function MyComponent() {
  const { agent, execute, status } = useAgent('planner');

  const handleClick = async () => {
    const result = await execute('generate daily plan', { /* context */ });
    console.log(result);
  };

  return (
    <div>
      <p>Agent Status: {status}</p>
      <button onClick={handleClick}>Execute</button>
    </div>
  );
}
```

**Returns:**
- `agent` - Agent state (id, name, description, capabilities, status)
- `execute(action, context)` - Function to execute an action
- `status` - Current agent status ('idle', 'thinking', 'executing', 'error')

---

#### `useMCPTool(toolName: string)`

Access MCP tools directly in your component.

```typescript
import { useMCPTool } from '../services/agents';

function SearchComponent() {
  const { execute, tool } = useMCPTool('search_leetcode');

  const handleSearch = async () => {
    const results = await execute({
      query: 'dynamic programming',
      difficulty: 'hard',
      company: 'Google'
    });
  };

  return <button onClick={handleSearch}>Search LeetCode</button>;
}
```

---

## Agent Status Indicators

### In Daily Planner Tile

The Daily Planner shows agent activity in the header:

```tsx
{agentStatus === 'thinking' || agentStatus === 'executing' ? (
  <span className="text-indigo-400 flex items-center">
    <span className="inline-block w-2 h-2 bg-indigo-400 rounded-full mr-1 animate-pulse" />
    AI {agentStatus}...
  </span>
) : (
  `${completedTasks}/${totalTasks} tasks completed`
)}
```

### In Chat Tile

The Chat tile shows:
- Number of active agents in the header
- Which agents handled each message
- Agent confidence scores

---

## Agent Status Dashboard Tile

The **Agent Status Tile** provides a real-time view of all agents:

**Features:**
- List of all 5 agents with their current status
- Agent capabilities and descriptions
- Last action performed by each agent
- Confidence scores (0-100%)
- Number of MCP tools available
- Visual status indicators (thinking, executing, idle, error)

**Status Colors:**
- 🟢 Green (idle) - Agent ready
- 🟡 Yellow (thinking) - Analyzing task
- 🔵 Blue (executing) - Performing action
- 🔴 Red (error) - Something went wrong

---

## Adding Custom MCP Tools

You can register your own MCP tools:

```typescript
import { mcpClient } from './services/agents';

// Register a custom tool
mcpClient.registerTool({
  name: 'check_application_status',
  description: 'Check the status of a job application',
  parameters: {
    company: 'string',
    position: 'string',
    applicationId: 'string'
  },
  execute: async (params) => {
    // Your custom logic here
    const status = await fetch(`/api/applications/${params.applicationId}`);
    return status.json();
  }
});
```

---

## Agent Best Practices

### 1. **Use the Right Agent for the Task**
- Don't use Planner for LeetCode recommendations
- Don't use Coach for resume optimization
- Let the orchestrator auto-select for complex tasks

### 2. **Provide Context**
Agents work better with more context:
```typescript
// ❌ Bad
await execute('help me');

// ✅ Good
await execute('generate study plan', {
  currentLevel: 'intermediate',
  targetCompanies: ['Google', 'Amazon'],
  weakAreas: ['dynamic programming', 'system design'],
  timeAvailable: 20 // hours per week
});
```

### 3. **Handle Agent Errors**
```typescript
try {
  const result = await execute('complex task', context);
} catch (error) {
  console.error('Agent failed:', error);
  // Fallback logic
}
```

### 4. **Monitor Agent Status**
Use the Agent Status Tile to see which agents are busy and what they're working on.

---

## Architecture

```
┌─────────────────────────────────────────┐
│         User Interface (React)          │
│  ┌────────────┐  ┌─────────────────┐   │
│  │ Chat Tile  │  │ Daily Planner   │   │
│  └─────┬──────┘  └────────┬────────┘   │
│        │                  │             │
│        └──────────┬───────┘             │
└───────────────────┼─────────────────────┘
                    │
         ┌──────────▼──────────┐
         │ Agent Orchestrator  │
         └──────────┬──────────┘
                    │
      ┌─────────────┼─────────────┐
      │             │             │
┌─────▼─────┐ ┌────▼────┐ ┌─────▼─────┐
│  Planner  │ │  Coach  │ │ Recruiter │
│   Agent   │ │  Agent  │ │   Agent   │
└─────┬─────┘ └────┬────┘ └─────┬─────┘
      │            │            │
      └────────────┼────────────┘
                   │
            ┌──────▼──────┐
            │  MCP Client │
            └──────┬──────┘
                   │
    ┌──────────────┼──────────────┐
    │              │              │
┌───▼────┐  ┌─────▼──────┐  ┌───▼─────┐
│LeetCode│  │   Resume   │  │ Company │
│ Search │  │  Analyzer  │  │Research │
│  Tool  │  │    Tool    │  │  Tool   │
└────────┘  └────────────┘  └─────────┘
```

---

## Troubleshooting

### Agent Not Responding
1. Check Agent Status Tile - is the agent showing 'error'?
2. Open browser console (F12) for error messages
3. Verify backend is running on port 8000
4. Check that Groq API key is set in `.env`

### MCP Tool Fails
1. Ensure the tool is registered: `mcpClient.listTools()`
2. Verify parameters match the tool definition
3. Check backend logs for API errors

### Multiple Agents Conflict
- The orchestrator prevents conflicts by managing agent execution
- If issues occur, manually select specific agents instead of using orchestrator

---

## Future Enhancements

Planned features for the AI Agent system:

1. **Memory & Learning**
   - Agents remember past interactions
   - Personalized recommendations based on history

2. **More MCP Tools**
   - GitHub integration
   - LinkedIn profile analyzer
   - Salary negotiation advisor
   - Calendar integration

3. **Agent Collaboration**
   - Agents can request help from other agents
   - Shared knowledge base

4. **Custom Agent Creation**
   - Build your own specialized agents
   - Visual agent builder UI

5. **Voice Interaction**
   - Talk to agents via speech-to-text
   - Audio responses

---

## Examples

### Example 1: Complete FAANG Prep Workflow

```typescript
// 1. Generate daily plan with Planner
const plan = await plannerAgent.generateDailyPlan({
  leetcodeGoal: 3,
  applications: myApplications,
  interviews: upcomingInterviews
});

// 2. Get LeetCode recommendations from Coach
const problems = await coachAgent.recommendNextProblems(
  solvedProblems,
  'FAANG prep'
);

// 3. Research target companies with Researcher
const companyInfo = await researcherAgent.researchCompany('Google');

// 4. Optimize resume with Recruiter
const resumeFeedback = await recruiterAgent.tailorResume(
  myResume,
  targetJobDescription
);

// 5. Analyze progress with Analyzer
const insights = await analyzerAgent.analyzeWeeklyProgress({
  leetcodeSolved: 25,
  applicationsSent: 15,
  interviewsCompleted: 3
});
```

### Example 2: Using Orchestrator for Multi-Step Task

```typescript
const result = await orchestrator.executeTask(
  'Help me prepare for a Google interview in 4 weeks',
  {
    currentSkills: ['JavaScript', 'React', 'Node.js'],
    leetcodeProgress: { easy: 50, medium: 20, hard: 5 },
    targetRole: 'Senior Frontend Engineer'
  }
);

// Result includes recommendations from Planner, Coach, and Researcher
console.log(result.agents); // ['planner', 'coach', 'researcher']
```

---

## Summary

🎉 **GradPilot now has 5 AI agents with MCP integration!**

- **Planner** - Organize your day
- **Coach** - Master LeetCode
- **Recruiter** - Optimize applications
- **Researcher** - Learn about companies
- **Analyzer** - Track your progress

All agents work together through the **Agent Orchestrator** and can access **4 MCP tools** for specialized tasks.

**Next Steps:**
1. Open the app at http://localhost:5173
2. Check out the Agent Status Tile (top right)
3. Try AI task generation in Daily Planner (click ✨)
4. Chat with agents to see them in action
5. Watch the agents coordinate in real-time!

---

**Built with Claude Code** 🤖
