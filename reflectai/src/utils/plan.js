/**
 * Pure helpers for building the Next Year Plan (Q1-Q4) and privacy-safe Share Story.
 */

/**
 * Maps an active (accepted or edited) insight into a concrete Q1-Q4 roadmap item.
 * Disagreed insights are excluded and generate no actions.
 * @param {object} insight
 * @param {number} idx
 * @returns {object}
 */
function insightToPlanItem(insight, idx) {
  const titleLower = insight.title.toLowerCase();
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
  const quarter = quarters[idx % 4];

  if (titleLower.includes('burnout trap')) {
    return {
      id: `PLN-${insight.id}`,
      quarter: 'Q1',
      actionType: 'Stop',
      title: insight.status === 'edited' ? `Address: ${insight.title}` : 'Stop unscheduled scope creep & 15+ meeting weeks',
      effort: 'M',
      done: false,
      motivatingInsightId: insight.id,
      motivatingInsightTitle: insight.title,
    };
  }
  if (titleLower.includes('purpose-driven sprint')) {
    return {
      id: `PLN-${insight.id}`,
      quarter: 'Q3',
      actionType: 'Continue',
      title: 'Continue purpose-driven launch sprints with clear milestones',
      effort: 'L',
      done: false,
      motivatingInsightId: insight.id,
      motivatingInsightTitle: insight.title,
    };
  }
  if (titleLower.includes('protected focus') || titleLower.includes('automation')) {
    return {
      id: `PLN-${insight.id}`,
      quarter: 'Q1',
      actionType: 'Continue',
      title: 'Continue No-Meeting Wednesdays & status/CI automation',
      effort: 'S',
      done: false,
      motivatingInsightId: insight.id,
      motivatingInsightTitle: insight.title,
    };
  }
  if (titleLower.includes('boundary reset')) {
    return {
      id: `PLN-${insight.id}`,
      quarter: 'Q2',
      actionType: 'Start',
      title: 'Start post-crunch cool-down weeks & triage delegation',
      effort: 'M',
      done: false,
      motivatingInsightId: insight.id,
      motivatingInsightTitle: insight.title,
    };
  }
  if (titleLower.includes('launch proved')) {
    return {
      id: `PLN-${insight.id}`,
      quarter: 'Q3',
      actionType: 'Continue',
      title: 'Continue live user feedback loops ahead of major releases',
      effort: 'M',
      done: false,
      motivatingInsightId: insight.id,
      motivatingInsightTitle: insight.title,
    };
  }
  if (titleLower.includes('thin evidence')) {
    return {
      id: `PLN-${insight.id}`,
      quarter: 'Q2',
      actionType: 'Start',
      title: 'Start 10-minute Friday check-in to prevent blank months',
      effort: 'S',
      done: false,
      motivatingInsightId: insight.id,
      motivatingInsightTitle: insight.title,
    };
  }
  if (titleLower.includes('convenience spending')) {
    return {
      id: `PLN-${insight.id}`,
      quarter: 'Q4',
      actionType: 'Stop',
      title: 'Stop crunch-week convenience spending & audit unused SaaS',
      effort: 'S',
      done: false,
      motivatingInsightId: insight.id,
      motivatingInsightTitle: insight.title,
    };
  }
  if (titleLower.includes('messy')) {
    return {
      id: `PLN-${insight.id}`,
      quarter: 'Q4',
      actionType: 'Start',
      title: 'Start standardized date & 1-10 energy tagging on notes',
      effort: 'S',
      done: false,
      motivatingInsightId: insight.id,
      motivatingInsightTitle: insight.title,
    };
  }

  return {
    id: `PLN-${insight.id}`,
    quarter,
    actionType: insight.category === 'blindSpot' ? 'Start' : 'Continue',
    title: insight.title,
    effort: 'M',
    done: false,
    motivatingInsightId: insight.id,
    motivatingInsightTitle: insight.title,
  };
}

/**
 * Builds Q1-Q4 roadmap items from accepted/edited insights (disagreed insights create no actions).
 * @param {Array<object>} insights
 * @returns {Array<object>}
 */
export function buildPlanFromInsights(insights = []) {
  const active = insights.filter((ins) => ins.status !== 'disagreed');
  return active.map((ins, idx) => insightToPlanItem(ins, idx));
}

/**
 * Builds privacy-safe narrative story cards from public entries, active insights, and plan items.
 * Private entries are excluded before generation.
 * @param {Array<object>} publicEntries
 * @param {Array<object>} insights
 * @param {Array<object>} planItems
 * @returns {Array<object>}
 */
export function buildStoryCards(publicEntries = [], insights = [], planItems = []) {
  const activeInsights = insights.filter((i) => i.status !== 'disagreed');
  const patterns = activeInsights.filter((i) => i.category === 'pattern');
  const turningPoints = activeInsights.filter((i) => i.category === 'turningPoint');

  const highlightsCard = {
    id: 'STORY-01',
    kind: 'highlights',
    title: 'Year Highlights',
    body:
      patterns.length > 0
        ? patterns.map((p) => `• ${p.title}: ${p.summary}`).join('\n')
        : `Reviewed ${publicEntries.length} public reflections across the year.`,
    evidenceCount: patterns.reduce((sum, p) => sum + (p.evidenceIds?.length || 0), 0),
  };

  const turningCard = {
    id: 'STORY-02',
    kind: 'turningPoints',
    title: 'Turning Points & Resilience',
    body:
      turningPoints.length > 0
        ? turningPoints.map((t) => `• ${t.title}: ${t.summary}`).join('\n')
        : 'Shifted from reactive crunch to intentional boundaries and high-purpose shipping.',
    evidenceCount: turningPoints.reduce((sum, t) => sum + (t.evidenceIds?.length || 0), 0),
  };

  const focusCard = {
    id: 'STORY-03',
    kind: 'nextYearFocus',
    title: 'Next-Year Focus',
    body:
      planItems.length > 0
        ? planItems
            .slice(0, 4)
            .map((p) => `• [${p.quarter} • ${p.actionType} • ${p.effort}] ${p.title}`)
            .join('\n')
        : '• Protect deep-work blocks and keep weekly reflection habits light.',
    evidenceCount: planItems.length,
  };

  return [highlightsCard, turningCard, focusCard];
}

/**
 * Exports plan items as formatted Markdown.
 * @param {Array<object>} planItems
 * @returns {string}
 */
export function exportPlanMarkdown(planItems = []) {
  const lines = ['# ReflectMe : Year-in-Review Analyst — Next Year Roadmap (Q1–Q4)', ''];
  for (const q of ['Q1', 'Q2', 'Q3', 'Q4']) {
    const items = planItems.filter((p) => p.quarter === q);
    lines.push(`## ${q}`);
    if (items.length === 0) {
      lines.push('- _No items scheduled_');
    } else {
      for (const item of items) {
        const check = item.done ? 'x' : ' ';
        lines.push(
          `- [${check}] **${item.actionType}** (${item.effort}): ${item.title} _(from ${item.motivatingInsightId})_`
        );
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}

/**
 * Exports plan items as formatted JSON string.
 * @param {Array<object>} planItems
 * @returns {string}
 */
export function exportPlanJson(planItems = []) {
  return JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      roadmap: planItems,
    },
    null,
    2
  );
}

/**
 * Exports privacy-safe story cards as Markdown.
 * @param {Array<object>} storyCards
 * @param {number} privateExcludedCount
 * @returns {string}
 */
export function exportStoryMarkdown(storyCards = [], privateExcludedCount = 0) {
  const lines = [
    '# My Year-in-Review Story',
    `> Privacy Check Passed — ${privateExcludedCount} private item(s) excluded before generation.`,
    '',
  ];
  for (const card of storyCards) {
    lines.push(`## ${card.title}`);
    lines.push(card.body);
    lines.push('');
  }
  return lines.join('\n');
}

/**
 * Drafts a LinkedIn post with required hashtags, mentions, and photo reminder.
 * @param {Array<object>} storyCards
 * @returns {string}
 */
export function buildLinkedInDraft(storyCards = []) {
  const summaryLines = storyCards
    .map((c) => `${c.title}:\n${c.body}`)
    .join('\n\n');

  return [
    'Just wrapped up my Year-in-Review with ReflectMe : Year-in-Review Analyst — turning a full year of notes, calendar blocks, and project logs into an evidence-backed roadmap (with all private items safely excluded).',
    '',
    summaryLines,
    '',
    'Reminder: Add a personal photo or chart screenshot before posting!',
    '',
    '#BuildwithAI #PromptWars @googlefordevelopers @hack2skill',
  ].join('\n');
}
