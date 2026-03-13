import type { RenderContext, AgentEntry, AgentMember } from '../types.js';
import { yellow, green, magenta, dim } from './colors.js';

export function renderAgentsLine(ctx: RenderContext): string | null {
  const { agents } = ctx.transcript;

  const runningAgents = agents.filter((a) => a.status === 'running');
  const recentCompleted = agents
    .filter((a) => a.status === 'completed')
    .slice(-2);

  const toShow = [...runningAgents, ...recentCompleted].slice(-3);

  if (toShow.length === 0) {
    return null;
  }

  const lines: string[] = [];

  for (const agent of toShow) {
    lines.push(formatAgent(agent));
  }

  return lines.join('\n');
}

function formatAgent(agent: AgentEntry): string {
  const statusIcon = agent.status === 'running' ? yellow('◐') : green('✓');
  const type = magenta(agent.type);
  const modelStr = agent.members ? formatTeamModels(agent.members) : agent.model ? `[${agent.model}]` : '';
  const model = modelStr ? dim(modelStr) : '';
  const desc = agent.description ? dim(`: ${truncateDesc(agent.description)}`) : '';
  const elapsed = formatElapsed(agent);

  return `${statusIcon} ${type}${model ? ` ${model}` : ''}${desc} ${dim(`(${elapsed})`)}`;
}

function formatTeamModels(members: AgentMember[]): string {
  const counts = new Map<string, number>();
  for (const m of members) {
    if (m.model) counts.set(m.model, (counts.get(m.model) ?? 0) + 1);
  }
  if (counts.size === 0) return '';
  const parts = Array.from(counts.entries()).map(([m, n]) => n > 1 ? `${m}×${n}` : m);
  return `[${parts.join(' + ')}]`;
}

function truncateDesc(desc: string, maxLen: number = 40): string {
  if (desc.length <= maxLen) return desc;
  return desc.slice(0, maxLen - 3) + '...';
}

function formatElapsed(agent: AgentEntry): string {
  const now = Date.now();
  const start = agent.startTime.getTime();
  const end = agent.endTime?.getTime() ?? now;
  const ms = end - start;

  if (ms < 1000) return '<1s';
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;

  const mins = Math.floor(ms / 60000);
  const secs = Math.round((ms % 60000) / 1000);
  return `${mins}m ${secs}s`;
}
