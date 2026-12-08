import { parseQuickCommand } from './quick-reading.js?v=54';
import { answerGroundedQuestion } from './grounded-questions.js?v=54';

export function planComposerRequest(request, instruments) {
  const value=String(request??'').trim().slice(0,440);
  const clauses=value.split(/[,;]\s*(?:(?:ve\s+)?(?:sonra|ardından|then|after that)\s+)?|\s+(?:ve\s+sonra|sonra|ardından|then|after that)\s+/iu)
    .map(part=>part.trim()).filter(Boolean);
  const primary=parseQuickCommand(clauses[0]||'',instruments);
  if (clauses.length!==2 || !['read','compare'].includes(primary.type)) return null;
  const [action,question]=clauses;
  const query=question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
  // No implicit second command, trade submission, raw code or external action.
  if (/\b(?:emir|pozisyon|al|sat|long|short|trade|order|buy|sell|delete|sil|upload|yukle|indir|paylas|publish|deploy|key|apikey|api key|password|parola)\b/.test(query)) return null;
  const secondary=parseQuickCommand(question,instruments);
  if (!secondary.error && !(secondary.type==='followup' && ['summary','divergence'].includes(secondary.topic))) return null;
  if (answerGroundedQuestion(question,{})===null) return null;
  return { action, question, primary };
}
