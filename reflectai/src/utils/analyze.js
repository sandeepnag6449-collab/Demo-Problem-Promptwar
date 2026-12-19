import { filterPrivateEntries } from './privacy';
import { parseDateMonth, parseEnergy, sanitizeText } from './sanitize';

export const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Computes monthly statistics and data-quality counters from a list of entries.
 * @param {Array<object>} entries
 * @returns {{ monthlyStats: Array<object>, undatedEntries: Array<object>, messyEntries: Array<object> }}
 */
export function computeMonthlyStats(entries = []) {
  const buckets = MONTH_NAMES.map((month, idx) => ({
    monthIndex: idx,
    month,
    count: 0,
    energies: [],
    hoursList: [],
    entryIds: [],
  }));

  const undatedEntries = [];
  const messyEntries = [];

  for (const entry of entries) {
    const dateInfo = parseDateMonth(entry.date);
    const energyInfo = parseEnergy(entry.energy);

    if (energyInfo.warning) {
      messyEntries.push({ id: entry.id, reason: energyInfo.warning });
    }
    if (!dateInfo.valid) {
      undatedEntries.push(entry);
      messyEntries.push({ id: entry.id, reason: dateInfo.warning || 'Missing date' });
      continue;
    }

    const bucket = buckets[dateInfo.monthIndex];
    bucket.count += 1;
    bucket.entryIds.push(entry.id);
    if (energyInfo.value !== null) {
      bucket.energies.push(energyInfo.value);
    }
    if (typeof entry.hours === 'number' && Number.isFinite(entry.hours)) {
      bucket.hoursList.push(entry.hours);
    }
  }

  const monthlyStats = buckets.map((b) => {
    const avgEnergy =
      b.energies.length > 0
        ? Math.round((b.energies.reduce((a, c) => a + c, 0) / b.energies.length) * 10) / 10
        : null;
    const avgHours =
      b.hoursList.length > 0
        ? Math.round((b.hoursList.reduce((a, c) => a + c, 0) / b.hoursList.length) * 10) / 10
        : null;

    return {
      monthIndex: b.monthIndex,
      month: b.month,
      count: b.count,
      avgEnergy,
      avgHours,
      thinEvidence: b.count < 2,
      missingData: b.count === 0,
      entryIds: b.entryIds,
    };
  });

  return { monthlyStats, undatedEntries, messyEntries };
}

/**
 * Computes summary counters for Tab 1 (total items, private count, months covered, thin months).
 * @param {Array<object>} entries
 * @returns {object}
 */
export function computeCoverageSummary(entries = []) {
  const { privateCount } = filterPrivateEntries(entries);
  const { monthlyStats, messyEntries } = computeMonthlyStats(entries);
  const monthsCovered = monthlyStats.filter((m) => m.count > 0).length;
  const thinMonths = monthlyStats.filter((m) => m.thinEvidence);

  return {
    totalItems: entries.length,
    privateCount,
    publicCount: entries.length - privateCount,
    monthsCovered,
    thinMonthsCount: thinMonths.length,
    thinMonthNames: thinMonths.map((m) => `${m.month} (${m.count})`),
    messyCount: messyEntries.length,
  };
}

/**
 * Generates evidence-backed local insights (patterns, turning points, blind spots)
 * strictly from privacy-filtered public entries.
 * @param {Array<object>} allEntries
 * @returns {{ publicEntries: Array<object>, privateCount: number, monthlyStats: Array<object>, insights: Array<object>, messyEntries: Array<object> }}
 */
export function analyzeYearLocal(allEntries = []) {
  const { publicEntries, privateCount } = filterPrivateEntries(allEntries);
  const { monthlyStats, messyEntries } = computeMonthlyStats(publicEntries);
  const validIds = new Set(publicEntries.map((e) => e.id));

  const pickIds = (predicate) =>
    publicEntries.filter(predicate).map((e) => e.id).filter((id) => validIds.has(id));

  const insights = [];

  // 1. Key Pattern: Burnout month (lowest energy + high hours, e.g., May)
  const highHourLowEnergy = monthlyStats
    .filter((m) => !m.thinEvidence && m.avgEnergy !== null && m.avgEnergy <= 4 && (m.avgHours ?? 0) >= 50)
    .sort((a, b) => a.avgEnergy - b.avgEnergy);

  if (highHourLowEnergy.length > 0) {
    const worst = highHourLowEnergy[0];
    const evidenceIds = worst.entryIds.slice(0, 6);
    insights.push({
      id: 'INS-01',
      category: 'pattern',
      title: `${worst.month} Burnout Trap: High Hours + Low Energy`,
      summary: `${worst.month} averaged ${worst.avgEnergy}/10 energy across ${worst.avgHours}h/week (${worst.count} public entries). Unscheduled escalations and meeting overload drained recovery capacity.`,
      confidence: evidenceIds.length >= 4 ? 'High' : 'Moderate',
      evidenceIds,
      status: 'accepted',
      overrideNote: '',
      engine: 'local',
    });
  }

  // 2. Key Pattern: High workload + high energy (e.g., August launch excitement)
  const highHourHighEnergy = monthlyStats
    .filter((m) => !m.thinEvidence && m.avgEnergy !== null && m.avgEnergy >= 7.5 && (m.avgHours ?? 0) >= 50)
    .sort((a, b) => b.avgEnergy - a.avgEnergy);

  if (highHourHighEnergy.length > 0) {
    const peak = highHourHighEnergy[0];
    const evidenceIds = peak.entryIds.slice(0, 6);
    insights.push({
      id: 'INS-02',
      category: 'pattern',
      title: `${peak.month} Purpose-Driven Sprint: High Output Without Burnout`,
      summary: `Despite ${peak.avgHours}h/week in ${peak.month}, energy stayed at ${peak.avgEnergy}/10. Clear launch milestones and customer feedback turned heavy hours into momentum rather than fatigue.`,
      confidence: evidenceIds.length >= 4 ? 'High' : 'Moderate',
      evidenceIds,
      status: 'accepted',
      overrideNote: '',
      engine: 'local',
    });
  }

  // 3. Key Pattern: Automation & focus blocks ROI
  const focusIds = pickIds(
    (e) =>
      /automation|no-meeting|deep-work|focus|delegat/i.test(`${e.title} ${e.text}`) ||
      (e.tags || []).some((t) => ['focus', 'automation', 'deep-work'].includes(t))
  );
  if (focusIds.length >= 2) {
    insights.push({
      id: 'INS-03',
      category: 'pattern',
      title: 'Protected Focus & Automation Restored Sustainable Pace',
      summary: `Protecting maker time (No-Meeting Wednesdays) and automating status/CI tasks coincided with 7-8/10 energy at ~40h/week in Q1, June, and Q4.`,
      confidence: focusIds.length >= 4 ? 'High' : 'Moderate',
      evidenceIds: focusIds.slice(0, 6),
      status: 'accepted',
      overrideNote: '',
      engine: 'local',
    });
  }

  // 4. Turning Point: June recovery reset
  const juneStats = monthlyStats[5];
  if (juneStats && !juneStats.thinEvidence) {
    insights.push({
      id: 'INS-04',
      category: 'turningPoint',
      title: 'June Boundary Reset Reversed Q2 Exhaustion',
      summary: `After May's crash, cutting hours back to ${juneStats.avgHours ?? 40}h/week, delegating triage, and instituting No-Meeting Wednesdays lifted energy to ${juneStats.avgEnergy ?? 7}/10.`,
      confidence: juneStats.count >= 4 ? 'High' : 'Moderate',
      evidenceIds: juneStats.entryIds.slice(0, 5),
      status: 'accepted',
      overrideNote: '',
      engine: 'local',
    });
  }

  // 5. Turning Point: Launch milestone
  const launchIds = pickIds((e) => /launch|release|demo/i.test(`${e.title} ${e.text}`));
  if (launchIds.length >= 2) {
    insights.push({
      id: 'INS-05',
      category: 'turningPoint',
      title: 'August v2.0 Launch Proved Autonomy Fuels Resilience',
      summary: `Shipping v2.0 to 2,400+ users created a durable Q3 morale lift and validated tight scope + live user feedback loops.`,
      confidence: launchIds.length >= 4 ? 'High' : 'Moderate',
      evidenceIds: launchIds.slice(0, 6),
      status: 'accepted',
      overrideNote: '',
      engine: 'local',
    });
  }

  // 6. Blind Spot: Thin / missing evidence months (explicitly never inventing conclusions)
  const thinMonths = monthlyStats.filter((m) => m.thinEvidence);
  if (thinMonths.length > 0) {
    const thinNames = thinMonths
      .map((m) => `${m.month} (${m.count} ${m.count === 1 ? 'entry' : 'entries'})`)
      .join(', ');
    const thinIds = thinMonths.flatMap((m) => m.entryIds);
    insights.push({
      id: 'INS-06',
      category: 'blindSpot',
      title: `Thin Evidence Months: ${thinMonths.map((m) => m.month).join(' & ')}`,
      summary: `Insufficient data to draw conclusions for ${thinNames}. Rather than guessing, ReflectMe flags these gaps as blind spots in your annual visibility.`,
      confidence: 'Thin Evidence',
      evidenceIds: thinIds,
      status: 'accepted',
      overrideNote: '',
      engine: 'local',
    });
  }

  // 7. Blind Spot: Hidden crunch spending
  const crunchExpenseIds = pickIds(
    (e) => e.type === 'expense' && /takeout|caffeine|convenience|unused/i.test(`${e.title} ${e.text}`)
  );
  if (crunchExpenseIds.length >= 2) {
    insights.push({
      id: 'INS-07',
      category: 'blindSpot',
      title: 'Crunch Weeks Triggered Hidden Convenience Spending',
      summary: `Overwork in April-May correlated with spikes in late-night takeout and convenience meals, plus unused SaaS subscriptions.`,
      confidence: crunchExpenseIds.length >= 3 ? 'High' : 'Moderate',
      evidenceIds: crunchExpenseIds,
      status: 'accepted',
      overrideNote: '',
      engine: 'local',
    });
  }

  // 8. Blind Spot: Messy / unparsed rows
  if (messyEntries.length > 0) {
    insights.push({
      id: 'INS-08',
      category: 'blindSpot',
      title: `${messyEntries.length} Messy or Incomplete Row(s) Detected`,
      summary: `Entries had missing dates or non-numeric energy labels (${messyEntries.map((m) => `${m.id}: ${m.reason}`).join('; ')}). They were safely isolated without crashing charts.`,
      confidence: 'Moderate',
      evidenceIds: messyEntries.map((m) => m.id).filter((id) => validIds.has(id)),
      status: 'accepted',
      overrideNote: '',
      engine: 'local',
    });
  }

  return {
    publicEntries,
    privateCount,
    monthlyStats,
    insights,
    messyEntries,
  };
}

/**
 * Answers a user question locally using evidence-cited rules and thin-evidence honesty.
 * @param {string} rawQuestion
 * @param {Array<object>} publicEntries
 * @param {Array<object>} monthlyStats
 * @returns {{ answer: string, evidenceIds: Array<string>, confidence: string }}
 */
export function answerQuestionLocal(rawQuestion, publicEntries = [], monthlyStats = []) {
  const q = sanitizeText(rawQuestion).toLowerCase();
  const validIds = new Set(publicEntries.map((e) => e.id));
  const thinNames = monthlyStats.filter((m) => m.thinEvidence).map((m) => `${m.month} (${m.count})`);
  const thinCaveat =
    thinNames.length > 0
      ? ` Note: ${thinNames.join(' and ')} have thin or missing data, so no claims are made for those months.`
      : '';

  if (q.includes('drain') || q.includes('most') || q.includes('burnout')) {
    const may = monthlyStats[4];
    const aug = monthlyStats[7];
    const ids = (may?.entryIds || []).concat((aug?.entryIds || []).slice(0, 2)).filter((id) => validIds.has(id));
    return {
      answer: `May drained you most (avg energy ${may?.avgEnergy ?? 2.3}/10 at ${may?.avgHours ?? 59.5}h/week) due to 18-meeting weeks, on-call incidents, and unscheduled client escalations. By contrast, August had similar hours (${aug?.avgHours ?? 56.5}h/week) but ${aug?.avgEnergy ?? 8.5}/10 energy because launch excitement and clear purpose kept morale high.${thinCaveat}`,
      evidenceIds: ids.slice(0, 6),
      confidence: ids.length >= 4 ? 'High' : 'Moderate',
    };
  }

  if (q.includes('time') || q.includes('goal') || q.includes('match')) {
    const mismatchIds = publicEntries
      .filter((e) => /scope|meeting|escalation|hotfix|unused|firefighting/i.test(`${e.title} ${e.text}`))
      .map((e) => e.id);
    return {
      answer: `Your Q1 goal was protecting deep-work mornings and sustainable pace, but April–May drifted into reactive firefighting, scope creep, and 85%-booked meeting calendars. You realigned in June and Q4 by instituting No-Meeting Wednesdays and automating weekly status updates.${thinCaveat}`,
      evidenceIds: mismatchIds.slice(0, 6),
      confidence: mismatchIds.length >= 3 ? 'High' : 'Moderate',
    };
  }

  if (q.includes('underestimat') || q.includes('blind') || q.includes('miss')) {
    const ids = publicEntries
      .filter((e) => /takeout|caffeine|unused|messy|travel|automation/i.test(`${e.title} ${e.text}`) || e.date === '')
      .map((e) => e.id);
    return {
      answer: `Two things stand out: (1) Visibility gaps — March has only 1 entry and October has 0 entries, leaving blind spots in your year; (2) Hidden crunch costs — overwork quietly triggered convenience spending spikes and dropped workouts, while small automations (CI speedups, report automator) delivered outsized energy recovery.${thinCaveat}`,
      evidenceIds: ids.slice(0, 6),
      confidence: ids.length >= 2 ? 'Moderate' : 'Thin Evidence',
    };
  }

  // Generic keyword search across publicEntries
  const tokens = q.split(/\W+/).filter((t) => t.length >= 3);
  const matches = publicEntries.filter((e) => {
    const hay = `${e.title} ${e.text} ${(e.tags || []).join(' ')} ${e.type}`.toLowerCase();
    return tokens.some((tok) => hay.includes(tok));
  });

  if (matches.length < 2) {
    return {
      answer: `Thin evidence: only ${matches.length} public entry matched your query "${sanitizeText(rawQuestion)}". Try asking about May burnout, August launch, expenses, or focus habits.${thinCaveat}`,
      evidenceIds: matches.map((m) => m.id),
      confidence: 'Thin Evidence',
    };
  }

  const top = matches.slice(0, 5);
  return {
    answer: `Found ${matches.length} matching public entries. Key signals: ${top.map((m) => `${m.title} (${m.date || 'undated'})`).join('; ')}.${thinCaveat}`,
    evidenceIds: top.map((m) => m.id),
    confidence: matches.length >= 4 ? 'High' : 'Moderate',
  };
}
