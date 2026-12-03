import type {
  AuditCategory,
  AuditItem,
  BriefAnalysis,
  BriefField,
  ChecklistItem,
  ClientQuestion,
  PriorityLevel,
  TextSpan,
} from '../types/brief';

interface PatternRule {
  regex: RegExp;
  category: AuditCategory;
  title: string | ((match: string) => string);
  explanation: string | ((match: string) => string);
  question?: string | ((match: string) => string);
  priority?: PriorityLevel;
  relatedFieldId?: string;
  isPageQuantifier?: boolean;
  isDesignGroup?: boolean;
}

const CONFIRMED_RULES: PatternRule[] = [
  // Page / screen counts (kept distinct from deliverable nouns)
  {
    regex: /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*[-–]?\s*(pages?|screens?|views?|sections?|landing pages?)\b/gi,
    category: 'deliverable',
    title: (m) => `Page/screen scope: ${m}`,
    explanation: 'Specifies a concrete page, screen, or section count.',
    isPageQuantifier: true,
  },
  // Specific deliverable types
  {
    regex: /\b(marketing\s+website|portfolio\s+website|e-?commerce\s+(?:store|site|website)|web\s+app(?:lication)?|mobile\s+app|customer\s+dashboard|admin\s+panel|landing\s+page|website|web\s+portal|dashboard|blog|microsite|shopify\s+store|wordpress\s+site|saas\s+app)\b/gi,
    category: 'deliverable',
    title: (m) => `Deliverable type: ${m}`,
    explanation: 'Identifies the primary digital product to be built.',
  },
  // Named page list in parentheses
  {
    regex: /\(([^)]{3,80})\)/g,
    category: 'deliverable',
    title: (m) => `Listed items: ${m}`,
    explanation: 'Explicitly enumerates pages, deliverables, or details in the request.',
  },
  // Explicit features
  {
    regex: /\b(user\s+(?:login|auth(?:entication)?|signup|accounts?)|contact\s+form|email\s+form|stripe\s+(?:checkout|payments?|billing)|payment\s+(?:gateway|integration|checkout)|checkout\s+flow|analytics\s+(?:charts?|dashboard)|csv\s+export|pdf\s+export|booking\s+(?:calendar|system)|search\s+(?:bar|functionality)|filtering|cms|newsletter\s+signup|dark\s+mode|multi-?language|notifications?|role-?based\s+access)\b/gi,
    category: 'feature',
    title: (m) => `Requested feature: ${m}`,
    explanation: 'Concrete functional capability explicitly requested by the client.',
  },
  // Explicit & relative dates / durations
  {
    regex: /\b((?:by|before|on|until|(?:deadline|launch|due)(?:\s+date)?(?:\s+is|\s+of|:)?)\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s*\d{4})?|(?:by|before|on|until|at)\s+(?:the\s+)?end\s+of\s+(?:this|next)\s+(?:week|month|quarter|year)|(?:by|before|on)\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:within|in)\s+\d+\s+(?:days?|weeks?|months?)|(?:by|before)\s+Q[1-4](?:\s*\d{4})?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/gi,
    category: 'timeline',
    title: (m) => `Target date/window: ${m}`,
    explanation: 'States an explicit or bounded calendar date, relative window, or duration.',
  },
  // Explicit budgets
  {
    regex: /(?:[$£€]\s?\d{1,3}(?:,\d{3})*(?:\.\d{2})?(?:\s*k)?|\b\d{1,3}(?:,\d{3})*\s*(?:usd|eur|gbp|dollars?)\b|\b(?:budget|fixed\s+(?:price|budget)|cap)\s+(?:of|is|around)?\s*[$£€]?\s?\d[\d,.]*k?\b|\b(?:under|max(?:imum)?)\s+\d+\s+hours?\b)/gi,
    category: 'constraint',
    title: (m) => `Budget / effort constraint: ${m}`,
    explanation: 'Provides a stated financial budget or hour cap.',
  },
  // Explicit device / platform / tech stack constraints
  {
    regex: /\b(mobile\s+support|desktop\s+and\s+mobile|next\.?js|react|vue|svelte|angular|tailwind\s*css|typescript|node\.?js|webflow|framer|shopify|wordpress|wix|squarespace|supabase|firebase|vercel|netlify|aws|postgres(?:ql)?|figma\s+mockups?)\b/gi,
    category: 'constraint',
    title: (m) => `Tech / platform constraint: ${m}`,
    explanation: 'Names a specific framework, platform, device support requirement, or design tool.',
  },
  // Explicit responsibilities / content ownership (stops before comma so mixed clauses split cleanly)
  {
    regex: /\b((?:we|client|our\s+(?:team|marketing\s+lead|designer|lead|copywriter)|i)\s+(?:will|can|'ll)\s+(?:provide|supply|send|deliver|write|handle)\s+[^.!?\n,;]{3,60}|our\s+designer\s+has\s+[^.!?\n,;]{3,50}|you\s+(?:will\s+)?handle\s+[^.!?\n,;]{3,50})\b/gi,
    category: 'responsibility',
    title: (m) => `Ownership stated: ${m}`,
    explanation: 'Clarifies who is responsible for content, design assets, or tasks.',
  },
  // Explicit definition of done / acceptance criteria
  {
    regex: /\b(acceptance\s+criteria:?\s*[^.!?\n]{4,90}|passes\s+lighthouse[^.!?\n]{3,50}|wcag\s*(?:2\.[01]\s*)?(?:aa|aaa)|(?:one|two|three|\d+)\s+rounds?\s+of\s+revisions?)\b/gi,
    category: 'definition_of_done',
    title: (m) => `Acceptance / Done criteria: ${m}`,
    explanation: 'Defines measurable quality targets or revision limits.',
  },
];

const UNCLEAR_RULES: PatternRule[] = [
  // Vague timelines
  {
    regex: /\b(quickly|asap|as\s+soon\s+as\s+possible|urgent(?:ly)?|soon|right\s+away|fast\s+turnaround|this\s+week-?ish|shortly|whenever\s+possible)\b/gi,
    category: 'timeline',
    title: (m) => `Vague timeline: "${m}"`,
    explanation: 'Does not define a concrete launch date, milestone, or turnaround window.',
    question: (m) => `You mentioned "${m}" — what is your target launch date or hard deadline?`,
    priority: 'high',
    relatedFieldId: 'field-timeline',
  },
  // Unclear / unsettled content or ownership clauses
  {
    regex: /\b(not\s+sure\s+about\s+[^.!?\n]{3,45}|unsure\s+about\s+[^.!?\n]{3,45}|tbd\s+on\s+[^.!?\n]{3,45}|still\s+deciding\s+(?:on\s+)?[^.!?\n]{3,45})\b/gi,
    category: 'responsibility',
    title: (m) => `Unsettled ownership/decision: "${m}"`,
    explanation: 'Explicitly marks an ownership or content decision as unresolved.',
    question: (m) => `Regarding "${m}" — who will own this deliverable and when will it be finalized?`,
    priority: 'high',
    relatedFieldId: 'field-responsibilities',
  },
  // Vague design / aesthetic adjectives (consolidated into 1 question if multiple appear)
  {
    regex: /\b(modern|simple|clean|sleek|minimal(?:ist)?|nice|fresh|cool|awesome|engaging|intuitive|user-?friendly|high-?end|world-?class|professional(?:\s+looking)?)\b/gi,
    category: 'design',
    title: (m) => `Subjective design term: "${m}"`,
    explanation: 'Aesthetic expectations vary widely without visual references, brand guidelines, or layout examples.',
    question: (m) => `When you say "${m}", can you share 2–3 reference sites or brand guidelines that match the look you want?`,
    priority: 'medium',
    isDesignGroup: true,
  },
  // Vague comparative references
  {
    regex: /\b((?:something\s+)?(?:like|similar\s+to)\s+[A-Z][A-Za-z0-9]+)\b/g,
    category: 'design',
    title: (m) => `Open-ended reference: "${m}"`,
    explanation: 'References another product without specifying which workflows, screens, or visual traits to adopt.',
    question: (m) => `For "${m}", which specific features or layout patterns do you want to mirror, and what should differ?`,
    priority: 'medium',
  },
  // Vague quantities / open-ended scope
  {
    regex: /\b(a\s+few|some\s+(?:features|pages|sections|charts)|several|various|basic\s+(?:functionality|features|setup)|standard\s+(?:features|setup)|etc\.?|and\s+more|things\s+like\s+that|stuff\s+like\s+that)\b/gi,
    category: 'deliverable',
    title: (m) => `Unbounded scope phrase: "${m}"`,
    explanation: 'Leaves the exact list of pages, features, or edge cases open to interpretation.',
    question: (m) => `Could you list the exact items meant by "${m}" so we can lock down the deliverables?`,
    priority: 'high',
    relatedFieldId: 'field-pages-scope',
  },
  // Vague technical/quality qualifiers
  {
    regex: /\b(mobile-?friendly|responsive|seo-?friendly|scalable|fast\s+performance|lightweight|robust)\b/gi,
    category: 'constraint',
    title: (m) => `Unspecified technical standard: "${m}"`,
    explanation: 'Common requirement that needs clear boundaries (e.g., target devices, Core Web Vitals, or SEO metadata scope).',
    question: (m) => `Regarding "${m}", are there specific devices, browsers, or measurable targets we should test against?`,
    priority: 'low',
    relatedFieldId: 'field-constraints',
  },
  // Vague budget
  {
    regex: /\b(affordable|reasonable\s+budget|cheap|budget-?friendly|competitive\s+price|around\s+[$£€]\s?\d[\d,.]*k?)\b/gi,
    category: 'constraint',
    title: (m) => `Unconfirmed budget phrasing: "${m}"`,
    explanation: 'Indicates a rough range or price sensitivity rather than an approved fixed budget or cap.',
    question: (m) => `You mentioned "${m}" — what is the approved budget range or ceiling for this phase?`,
    priority: 'high',
    relatedFieldId: 'field-constraints',
  },
];

interface RawMatch {
  start: number;
  end: number;
  quote: string;
  status: 'confirmed' | 'unclear';
  category: AuditCategory;
  title: string;
  explanation: string;
  question?: string;
  priority?: PriorityLevel;
  relatedFieldId?: string;
  isPageQuantifier?: boolean;
  isDesignGroup?: boolean;
}

function resolveMatches(text: string): RawMatch[] {
  const candidates: RawMatch[] = [];

  const collect = (rules: PatternRule[], status: 'confirmed' | 'unclear') => {
    for (const rule of rules) {
      const regex = new RegExp(rule.regex.source, rule.regex.flags);
      let match: RegExpExecArray | null;
      while ((match = regex.exec(text)) !== null) {
        const quote = match[0];
        if (!quote.trim()) continue;
        const start = match.index;
        const end = start + quote.length;
        candidates.push({
          start,
          end,
          quote,
          status,
          category: rule.category,
          title: typeof rule.title === 'function' ? rule.title(quote) : rule.title,
          explanation:
            typeof rule.explanation === 'function' ? rule.explanation(quote) : rule.explanation,
          question:
            typeof rule.question === 'function' ? rule.question(quote) : rule.question,
          priority: rule.priority,
          relatedFieldId: rule.relatedFieldId,
          isPageQuantifier: rule.isPageQuantifier,
          isDesignGroup: rule.isDesignGroup,
        });
      }
    }
  };

  collect(UNCLEAR_RULES, 'unclear');
  collect(CONFIRMED_RULES, 'confirmed');

  candidates.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (b.end - b.start !== a.end - a.start) return b.end - b.start - (a.end - a.start);
    return a.status === 'unclear' ? -1 : 1;
  });

  const accepted: RawMatch[] = [];
  for (const cand of candidates) {
    const overlaps = accepted.some(
      (existing) => cand.start < existing.end && cand.end > existing.start
    );
    if (!overlaps) {
      accepted.push(cand);
    }
  }

  return accepted.sort((a, b) => a.start - b.start);
}

function buildTextSpans(text: string, matches: RawMatch[], itemIds: string[]): TextSpan[] {
  const spans: TextSpan[] = [];
  let cursor = 0;

  matches.forEach((m, idx) => {
    if (m.start > cursor) {
      spans.push({
        start: cursor,
        end: m.start,
        text: text.slice(cursor, m.start),
        status: 'plain',
      });
    }
    spans.push({
      start: m.start,
      end: m.end,
      text: text.slice(m.start, m.end),
      status: m.status,
      auditItemId: itemIds[idx],
      tooltip: m.title,
    });
    cursor = m.end;
  });

  if (cursor < text.length) {
    spans.push({
      start: cursor,
      end: text.length,
      text: text.slice(cursor),
      status: 'plain',
    });
  }

  return spans;
}

export function calculateClarityScore(
  confirmedCount: number,
  unclearCount: number,
  missingCount: number,
  resolvedFieldCount = 0
): { clarityScore: number; clarityLabel: BriefAnalysis['clarityLabel'] } {
  const effectiveConfirmed = confirmedCount + resolvedFieldCount;
  const effectiveMissing = Math.max(0, missingCount - resolvedFieldCount);

  const rawScore = Math.round(
    Math.max(
      8,
      Math.min(
        98,
        ((effectiveConfirmed * 14) /
          Math.max(1, effectiveConfirmed + unclearCount * 0.9 + effectiveMissing * 1.4)) *
          7.2
      )
    )
  );

  const clarityScore = effectiveMissing >= 5 ? Math.min(rawScore, 38) : rawScore;
  const clarityLabel: BriefAnalysis['clarityLabel'] =
    clarityScore >= 72
      ? 'Ready to Scope'
      : clarityScore >= 42
        ? 'Partially Scoped'
        : 'Needs Clarification';

  return { clarityScore, clarityLabel };
}

export function analyzeRequest(rawInput: string): BriefAnalysis {
  const originalRequest = rawInput.trim();
  const matches = resolveMatches(originalRequest);

  const auditItems: AuditItem[] = [];
  const matchItemIds: string[] = [];

  matches.forEach((m, idx) => {
    const id = `audit-${m.status}-${idx + 1}`;
    matchItemIds.push(id);
    auditItems.push({
      id,
      status: m.status,
      category: m.category,
      title: m.title,
      quote: m.quote,
      spanStart: m.start,
      spanEnd: m.end,
      explanation: m.explanation,
    });
  });

  const confirmedByCategory = (cat: AuditCategory) =>
    auditItems.filter((item) => item.status === 'confirmed' && item.category === cat);

  const unclearByCategory = (cat: AuditCategory) =>
    auditItems.filter((item) => item.status === 'unclear' && item.category === cat);

  const pageQuantifierQuotes = matches
    .filter((m) => m.status === 'confirmed' && m.isPageQuantifier)
    .map((m) => m.quote);

  const deliverableNounQuotes = matches
    .filter((m) => m.status === 'confirmed' && m.category === 'deliverable' && !m.isPageQuantifier)
    .map((m) => m.quote);

  const hasExplicitPageCount = pageQuantifierQuotes.length > 0;
  const hasConfirmedFeatures = confirmedByCategory('feature').length > 0;
  const hasConfirmedTimeline = confirmedByCategory('timeline').length > 0;
  const hasConfirmedBudget = auditItems.some(
    (i) => i.status === 'confirmed' && i.category === 'constraint' && /[$£€]|budget|hours?/i.test(i.quote || '')
  );
  const hasConfirmedTech = auditItems.some(
    (i) =>
      i.status === 'confirmed' &&
      i.category === 'constraint' &&
      !/[$£€]|budget|hours?/i.test(i.quote || '')
  );
  const hasConfirmedResponsibility = confirmedByCategory('responsibility').length > 0;
  const hasUnclearResponsibility = unclearByCategory('responsibility').length > 0;
  const hasConfirmedDoD = confirmedByCategory('definition_of_done').length > 0;

  const missingSpecs: Array<{
    condition: boolean;
    category: AuditCategory;
    title: string;
    explanation: string;
    question: string;
    priority: PriorityLevel;
    relatedFieldId: string;
  }> = [
    {
      condition: !hasExplicitPageCount,
      category: 'deliverable',
      title: 'Missing: Page / screen count & site map',
      explanation:
        'The request does not state how many pages, screens, or views are included in the deliverable.',
      question: 'How many pages or screens are needed, and what is each page’s main purpose?',
      priority: 'high',
      relatedFieldId: 'field-pages-scope',
    },
    {
      condition: !hasConfirmedFeatures,
      category: 'feature',
      title: 'Missing: Core features & user actions',
      explanation:
        'No specific interactive features (e.g., forms, login, payments, CMS, search) are confirmed.',
      question:
        'What must visitors or users be able to do on the site (e.g., contact form, booking, login, payments)?',
      priority: 'high',
      relatedFieldId: 'field-features',
    },
    {
      condition: !hasConfirmedResponsibility && !hasUnclearResponsibility,
      category: 'content',
      title: 'Missing: Content, copy & visual assets ownership',
      explanation:
        'It is not stated who will provide the written copy, logo, brand assets, and photography.',
      question:
        'Who will provide the written copy, branding, and images—and when will those assets be ready?',
      priority: 'high',
      relatedFieldId: 'field-responsibilities',
    },
    {
      condition: !hasConfirmedTimeline && unclearByCategory('timeline').length === 0,
      category: 'timeline',
      title: 'Missing: Target launch date & milestones',
      explanation: 'No target completion date, launch window, or review milestones were provided.',
      question: 'What is your target launch date, and are there any fixed event deadlines?',
      priority: 'high',
      relatedFieldId: 'field-timeline',
    },
    {
      condition: !hasConfirmedBudget && unclearByCategory('constraint').length === 0,
      category: 'constraint',
      title: 'Missing: Budget range or commercial cap',
      explanation:
        'No budget ceiling, fixed-fee expectation, or hourly cap is mentioned to bound scope.',
      question: 'What budget range have you allocated for this project?',
      priority: 'medium',
      relatedFieldId: 'field-constraints',
    },
    {
      condition: !hasConfirmedTech,
      category: 'constraint',
      title: 'Missing: Tech stack, CMS & hosting preferences',
      explanation:
        'No preferred platform, CMS, domain/hosting setup, or third-party integrations are specified.',
      question:
        'Do you have an existing platform, CMS, or hosting provider we must use, or should we recommend one?',
      priority: 'medium',
      relatedFieldId: 'field-constraints',
    },
    {
      condition: !hasConfirmedDoD,
      category: 'definition_of_done',
      title: 'Missing: Definition of done & revision rounds',
      explanation:
        'Acceptance criteria, browser/device targets, and included revision rounds are not defined.',
      question:
        'What defines "done" for launch (e.g., revision rounds, analytics setup, handoff training)?',
      priority: 'low',
      relatedFieldId: 'field-dod',
    },
  ];

  missingSpecs.forEach((spec, idx) => {
    if (spec.condition) {
      auditItems.push({
        id: `audit-missing-${idx + 1}`,
        status: 'missing',
        category: spec.category,
        title: spec.title,
        explanation: spec.explanation,
      });
    }
  });

  // Build Draft Brief Fields — strictly using confirmed quotes, otherwise "To be confirmed"
  const confirmedFeatures = confirmedByCategory('feature').map((i) => i.quote!);
  const confirmedTimeline = confirmedByCategory('timeline').map((i) => i.quote!);
  const confirmedConstraints = confirmedByCategory('constraint').map((i) => i.quote!);
  const confirmedResp = confirmedByCategory('responsibility').map((i) => i.quote!);
  const confirmedDoD = confirmedByCategory('definition_of_done').map((i) => i.quote!);

  const primaryDeliverable = deliverableNounQuotes[0];
  const briefFields: BriefField[] = [
    {
      id: 'field-project-title',
      label: 'Project Deliverable',
      value: primaryDeliverable
        ? `${primaryDeliverable.charAt(0).toUpperCase() + primaryDeliverable.slice(1)}`
        : 'To be confirmed',
      isTbc: !primaryDeliverable,
      sourceQuote: primaryDeliverable,
      category: 'deliverable',
    },
    {
      id: 'field-pages-scope',
      label: 'Pages / Screen Scope',
      value: hasExplicitPageCount
        ? pageQuantifierQuotes.join(' • ')
        : 'To be confirmed (page/screen count not specified)',
      isTbc: !hasExplicitPageCount,
      sourceQuote: hasExplicitPageCount ? pageQuantifierQuotes.join(', ') : undefined,
      category: 'deliverable',
    },
    {
      id: 'field-features',
      label: 'Confirmed Features',
      value:
        confirmedFeatures.length > 0
          ? confirmedFeatures.join(', ')
          : 'To be confirmed',
      isTbc: confirmedFeatures.length === 0,
      sourceQuote: confirmedFeatures.join(', ') || undefined,
      category: 'feature',
    },
    {
      id: 'field-timeline',
      label: 'Target Timeline / Deadline',
      value:
        confirmedTimeline.length > 0
          ? confirmedTimeline.join(', ')
          : 'To be confirmed',
      isTbc: confirmedTimeline.length === 0,
      sourceQuote: confirmedTimeline.join(', ') || undefined,
      category: 'timeline',
    },
    {
      id: 'field-constraints',
      label: 'Budget & Technical Constraints',
      value:
        confirmedConstraints.length > 0
          ? confirmedConstraints.join(' • ')
          : 'To be confirmed',
      isTbc: confirmedConstraints.length === 0,
      sourceQuote: confirmedConstraints.join(', ') || undefined,
      category: 'constraint',
    },
    {
      id: 'field-responsibilities',
      label: 'Content & Asset Responsibilities',
      value:
        confirmedResp.length > 0
          ? confirmedResp.join(' • ')
          : 'To be confirmed',
      isTbc: confirmedResp.length === 0,
      sourceQuote: confirmedResp.join(', ') || undefined,
      category: 'responsibility',
    },
    {
      id: 'field-dod',
      label: 'Definition of Done & Revisions',
      value:
        confirmedDoD.length > 0
          ? confirmedDoD.join(' • ')
          : 'To be confirmed',
      isTbc: confirmedDoD.length === 0,
      sourceQuote: confirmedDoD.join(', ') || undefined,
      category: 'definition_of_done',
    },
  ];

  // Build Deliverables Checklist (only confirmed items + explicit TBC items)
  const checklist: ChecklistItem[] = [];
  let checkIdx = 1;

  for (const item of auditItems.filter((i) => i.status === 'confirmed')) {
    checklist.push({
      id: `chk-${checkIdx++}`,
      text: item.title.replace(/^[^:]+:\s*/, ''),
      checked: false,
      status: 'confirmed',
      quote: item.quote,
    });
  }

  for (const field of briefFields.filter((f) => f.isTbc)) {
    checklist.push({
      id: `chk-${checkIdx++}`,
      text: `${field.label}: To be confirmed with client`,
      checked: false,
      status: 'tbc',
    });
  }

  // Build prioritised Client Questions (consolidating overlapping design adjectives)
  const questions: ClientQuestion[] = [];
  const seenPrompts = new Set<string>();

  const designMatches = matches.filter((m) => m.status === 'unclear' && m.isDesignGroup);
  if (designMatches.length > 0) {
    const terms = Array.from(new Set(designMatches.map((m) => `"${m.quote}"`)));
    const formattedTerms =
      terms.length === 1
        ? terms[0]
        : `${terms.slice(0, -1).join(', ')} and ${terms[terms.length - 1]}`;
    questions.push({
      id: 'q-unclear-design',
      priority: 'medium',
      question: `When you say ${formattedTerms}, can you share 2–3 reference sites or brand guidelines that match the look you want?`,
      reason: `Clarifies ${formattedTerms}`,
      relatedQuote: designMatches.map((m) => m.quote).join(', '),
      selected: true,
    });
  }

  for (const m of matches) {
    if (m.status === 'unclear' && !m.isDesignGroup && m.question) {
      const key = m.question.toLowerCase();
      if (!seenPrompts.has(key)) {
        seenPrompts.add(key);
        questions.push({
          id: `q-unclear-${questions.length + 1}`,
          priority: m.priority || 'medium',
          question: m.question,
          reason: `Clarifies "${m.quote}"`,
          relatedQuote: m.quote,
          relatedFieldId: m.relatedFieldId,
          selected: true,
        });
      }
    }
  }

  for (const spec of missingSpecs) {
    if (spec.condition) {
      const key = spec.question.toLowerCase();
      if (!seenPrompts.has(key)) {
        seenPrompts.add(key);
        questions.push({
          id: `q-missing-${questions.length + 1}`,
          priority: spec.priority,
          question: spec.question,
          reason: spec.title.replace(/^Missing:\s*/, ''),
          relatedFieldId: spec.relatedFieldId,
          selected: true,
        });
      }
    }
  }

  const priorityRank: Record<PriorityLevel, number> = { high: 0, medium: 1, low: 2 };
  questions.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);

  const trimmedQuestions = questions.slice(0, 7);

  const confirmedCount = auditItems.filter((i) => i.status === 'confirmed').length;
  const unclearCount = auditItems.filter((i) => i.status === 'unclear').length;
  const missingCount = auditItems.filter((i) => i.status === 'missing').length;

  const { clarityScore, clarityLabel } = calculateClarityScore(
    confirmedCount,
    unclearCount,
    missingCount
  );

  return {
    id: `brief-${Date.now()}`,
    createdAt: new Date().toISOString(),
    originalRequest,
    clarityScore,
    clarityLabel,
    auditItems,
    spans: buildTextSpans(originalRequest, matches, matchItemIds),
    briefFields,
    checklist,
    questions: trimmedQuestions,
  };
}
