export type AuditStatus = 'confirmed' | 'unclear' | 'missing';

export type AuditCategory =
  | 'deliverable'
  | 'feature'
  | 'timeline'
  | 'constraint'
  | 'responsibility'
  | 'design'
  | 'definition_of_done'
  | 'content';

export type PriorityLevel = 'high' | 'medium' | 'low';

export interface AuditItem {
  id: string;
  status: AuditStatus;
  category: AuditCategory;
  title: string;
  quote?: string;
  spanStart?: number;
  spanEnd?: number;
  explanation: string;
}

export interface TextSpan {
  start: number;
  end: number;
  text: string;
  status: 'confirmed' | 'unclear' | 'plain';
  auditItemId?: string;
  tooltip?: string;
}

export interface BriefField {
  id: string;
  label: string;
  value: string;
  isTbc: boolean;
  sourceQuote?: string;
  category: AuditCategory;
}

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  status: 'confirmed' | 'tbc';
  quote?: string;
}

export interface ClientQuestion {
  id: string;
  priority: PriorityLevel;
  question: string;
  reason: string;
  relatedQuote?: string;
  relatedFieldId?: string;
  resolved?: boolean;
  selected: boolean;
}

export interface BriefAnalysis {
  id: string;
  customTitle?: string;
  createdAt: string;
  originalRequest: string;
  clarityScore: number;
  clarityLabel: 'Needs Clarification' | 'Partially Scoped' | 'Ready to Scope';
  auditItems: AuditItem[];
  spans: TextSpan[];
  briefFields: BriefField[];
  checklist: ChecklistItem[];
  questions: ClientQuestion[];
}

export interface RequestPreset {
  id: string;
  label: string;
  badge: string;
  description: string;
  text: string;
}
