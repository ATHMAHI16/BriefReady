import type { BriefAnalysis } from '../types/brief';

export function formatBriefAsMarkdown(analysis: BriefAnalysis): string {
  const lines: string[] = [];

  lines.push('# Project Draft Brief (BriefReady)');
  lines.push(`Generated: ${new Date(analysis.createdAt).toLocaleDateString()} | Clarity Score: ${analysis.clarityScore}% (${analysis.clarityLabel})`);
  lines.push('');
  lines.push('## Original Client Request');
  lines.push(`> ${analysis.originalRequest.replace(/\n/g, '\n> ')}`);
  lines.push('');
  lines.push('## Draft Brief (Confirmed Details Only)');
  for (const field of analysis.briefFields) {
    const alreadyLabeledTbc = /^to be confirmed/i.test(field.value);
    const statusTag = field.isTbc && !alreadyLabeledTbc ? ' *(To be confirmed)*' : '';
    lines.push(`- **${field.label}:** ${field.value}${statusTag}`);
    if (field.sourceQuote) {
      lines.push(`  - Source quote: \`"${field.sourceQuote}"\``);
    }
  }
  lines.push('');
  lines.push('## Deliverables Checklist');
  for (const item of analysis.checklist) {
    const box = item.checked ? '[x]' : '[ ]';
    const tag = item.status === 'tbc' ? ' *(To be confirmed)*' : '';
    lines.push(`- ${box} ${item.text}${tag}`);
  }
  lines.push('');

  const activeQuestions = analysis.questions.filter((q) => q.selected && !q.resolved);
  if (activeQuestions.length > 0) {
    lines.push('## Questions for the Client');
    activeQuestions.forEach((q, idx) => {
      lines.push(`${idx + 1}. **[${q.priority.toUpperCase()}]** ${q.question}`);
    });
  }

  return lines.join('\n');
}

export function formatQuestionsForClient(
  analysis: BriefAnalysis,
  format: 'email' | 'chat' = 'email'
): string {
  const active = analysis.questions.filter((q) => q.selected && !q.resolved);
  if (active.length === 0) return 'No questions selected.';

  if (format === 'chat') {
    const header = 'Hey! Thanks for sharing the project details. Before I put together a firm scope and timeline, could you clarify a few quick things?\n';
    const items = active.map((q, i) => `${i + 1}. ${q.question}`).join('\n');
    return `${header}\n${items}\n\nOnce these are confirmed, I can send over the final plan!`;
  }

  const header =
    'Hi there,\n\nThanks for reaching out with your project request! To make sure we are aligned on scope, timeline, and deliverables before starting, could you please confirm a few quick details?\n';
  const items = active
    .map((q, i) => `${i + 1}. ${q.question}`)
    .join('\n');
  const footer =
    '\nOnce we have your answers on these, I’ll finalize the project brief and share next steps.\n\nBest regards,';
  return `${header}\n${items}\n${footer}`;
}

export function formatChecklistAsText(analysis: BriefAnalysis): string {
  return analysis.checklist
    .map((item) => {
      const box = item.checked ? '[x]' : '[ ]';
      const tag = item.status === 'tbc' ? ' (To be confirmed)' : '';
      return `${box} ${item.text}${tag}`;
    })
    .join('\n');
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea fallback
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
