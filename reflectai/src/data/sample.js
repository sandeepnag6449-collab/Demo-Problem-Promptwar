/**
 * Built-in sample year datasets for ReflectAI (Individual and Team modes).
 * Individual mode includes ~25 journal entries, 12 calendar events, 12 expenses,
 * 10 project logs, 4 retros, 6 private items, thin/missing months (March=1, October=0),
 * May burnout, August launch high-workload+high-energy, and 2 messy rows.
 */

export const SAMPLE_INDIVIDUAL_YEAR = [
  // Journal Entries (25)
  { id: 'J-001', type: 'journal', date: '2025-01-08', title: 'Fresh Q1 kickoff', text: 'Set clear 2025 goals: ship v2, protect deep-work mornings, run 3x/week.', energy: 8, hours: 40, tags: ['goals', 'planning'], private: false },
  { id: 'J-002', type: 'journal', date: '2025-01-22', title: 'Steady momentum', text: 'Morning focus blocks worked well; said no to two recurring status meetings.', energy: 7, hours: 42, tags: ['focus'], private: false },
  { id: 'J-003', type: 'journal', date: '2025-02-06', title: 'Architecture deep dive', text: 'Mapped out the core data pipeline. Felt energized solving hard technical problems.', energy: 8, hours: 43, tags: ['deep-work'], private: false },
  { id: 'J-004', type: 'journal', date: '2025-02-19', title: 'Therapy & boundary check', text: 'Discussed saying yes out of guilt; committed to logging off by 6:30 PM.', energy: 6, hours: 44, tags: ['wellbeing'], private: true },
  // March: ONLY 1 entry across entire dataset
  { id: 'J-005', type: 'journal', date: '2025-03-14', title: 'Brief mid-March note', text: 'Busy travel week, barely opened my notebook.', energy: 6, hours: 41, tags: ['travel'], private: false },
  // April
  { id: 'J-006', type: 'journal', date: '2025-04-04', title: 'Scope creep begins', text: 'Added three unscheduled client requests to the sprint. Evenings getting tighter.', energy: 5, hours: 48, tags: ['scope'], private: false },
  { id: 'J-007', type: 'journal', date: '2025-04-21', title: 'Skipped workouts', text: 'Third week without running. Energy dipping as context-switching grows.', energy: 4, hours: 51, tags: ['health'], private: false },
  // May: Burnout (low energy, high hours)
  { id: 'J-008', type: 'journal', date: '2025-05-05', title: 'Running on fumes', text: 'Back-to-back firefighting all week. Woke up tired and behind on deliverables.', energy: 2, hours: 60, tags: ['burnout', 'overwork'], private: false },
  { id: 'J-009', type: 'journal', date: '2025-05-14', title: 'Doctor checkup stress note', text: 'Blood pressure elevated from poor sleep and 11-hour days. Need a real break.', energy: 2, hours: 62, tags: ['health', 'burnout'], private: true },
  { id: 'J-010', type: 'journal', date: '2025-05-27', title: 'Late May recovery start', text: 'Cancelled non-essential commitments and took Friday off to reset.', energy: 3, hours: 56, tags: ['recovery'], private: false },
  // June
  { id: 'J-011', type: 'journal', date: '2025-06-10', title: 'Rebuilding routines', text: 'Back to 40-hour weeks and morning walks. Sleep quality improving.', energy: 6, hours: 41, tags: ['habits'], private: false },
  { id: 'J-012', type: 'journal', date: '2025-06-24', title: 'Clarity returns', text: 'Delegated support triage; finally have space for strategic roadmap work.', energy: 7, hours: 40, tags: ['delegation'], private: false },
  // July
  { id: 'J-013', type: 'journal', date: '2025-07-09', title: 'Pre-launch sprint prep', text: 'Team aligned on August launch scope. High morale and clean handoffs.', energy: 7, hours: 45, tags: ['launch'], private: false },
  { id: 'J-014', type: 'journal', date: '2025-07-23', title: 'Beta user feedback', text: 'Early testers loved the new workflow. Energized by real customer stories.', energy: 8, hours: 46, tags: ['customers'], private: false },
  // August: High workload BUT high energy (launch excitement)
  { id: 'J-015', type: 'journal', date: '2025-08-06', title: 'Launch week adrenaline', text: 'Working long hours polishing release notes and demos, but buzzing with excitement.', energy: 9, hours: 56, tags: ['launch', 'excitement'], private: false },
  { id: 'J-016', type: 'journal', date: '2025-08-18', title: 'Post-launch surge', text: 'Signups doubled target! Heavy support volume, yet team energy is sky high.', energy: 8, hours: 58, tags: ['launch', 'growth'], private: false },
  { id: 'J-017', type: 'journal', date: '2025-08-29', title: 'August reflection', text: 'Proved that high hours with clear purpose feel energizing, unlike May chaos.', energy: 8, hours: 54, tags: ['reflection'], private: false },
  // September
  { id: 'J-018', type: 'journal', date: '2025-09-11', title: 'Decompression week', text: 'Dialed hours back down after launch. Celebrated with friends.', energy: 7, hours: 38, tags: ['balance'], private: false },
  { id: 'J-019', type: 'journal', date: '2025-09-25', title: 'Personal finance review', text: 'Reviewed savings and private investment allocation ahead of Q4.', energy: 7, hours: 40, tags: ['finance'], private: true },
  // October: NO DATA AT ALL
  // November
  { id: 'J-020', type: 'journal', date: '2025-11-07', title: 'Q4 planning', text: 'Picked up after quiet October. Focused on automation and cutting busywork.', energy: 7, hours: 42, tags: ['planning'], private: false },
  { id: 'J-021', type: 'journal', date: '2025-11-20', title: 'Mentoring highlight', text: 'Helped junior engineer ship their first major feature. Super rewarding.', energy: 8, hours: 41, tags: ['mentoring'], private: false },
  // December
  { id: 'J-022', type: 'journal', date: '2025-12-05', title: 'Year-end wrap', text: 'Closed out v2.1 cleanly without late nights. Proud of sustainable pace.', energy: 8, hours: 38, tags: ['sustainability'], private: false },
  { id: 'J-023', type: 'journal', date: '2025-12-16', title: 'Private family reflection', text: 'Grateful for family patience during May burnout and August launch.', energy: 9, hours: 35, tags: ['family'], private: true },
  // 2 Messy rows (blank date, "high" as energy)
  { id: 'J-024', type: 'journal', date: '', title: 'Undated quick voice memo', text: 'Remember to automate weekly status reports next quarter.', energy: 6, hours: 40, tags: ['messy'], private: false },
  { id: 'J-025', type: 'journal', date: '2025-12-18', title: 'Holiday energy note', text: 'Feeling great wrapping up the year with zero backlog.', energy: 'high', hours: 36, tags: ['messy'], private: false },

  // Calendar Events (12) — none in March or October
  { id: 'C-001', type: 'calendar', date: '2025-01-15', title: 'Q1 Goal Setting Offsite', text: '4h deep strategy session with zero slides.', hours: 42, energy: 8, tags: ['strategy'], private: false },
  { id: 'C-002', type: 'calendar', date: '2025-02-11', title: 'Architecture Review', text: 'Approved v2 core schema; saved 3 weeks of rework.', hours: 43, energy: 7, tags: ['engineering'], private: false },
  { id: 'C-003', type: 'calendar', date: '2025-04-12', title: 'Emergency Client Escalation', text: '6-hour weekend war-room on legacy export bug.', hours: 50, energy: 4, tags: ['firefighting'], private: false },
  { id: 'C-004', type: 'calendar', date: '2025-05-08', title: '18-Meeting Week Peak', text: 'Calendar 85% booked with status syncs; zero focus blocks.', hours: 61, energy: 2, tags: ['meetings', 'burnout'], private: false },
  { id: 'C-005', type: 'calendar', date: '2025-05-22', title: 'On-Call Incident Marathon', text: 'Two overnight pages in 4 days.', hours: 59, energy: 2, tags: ['oncall', 'burnout'], private: false },
  { id: 'C-006', type: 'calendar', date: '2025-06-16', title: 'No-Meeting Wednesdays Start', text: 'Blocked full Wednesdays for maker time.', hours: 40, energy: 7, tags: ['focus'], private: false },
  { id: 'C-007', type: 'calendar', date: '2025-07-17', title: 'User Testing Day', text: '5 live customer interviews; crystal-clear priorities.', hours: 45, energy: 8, tags: ['research'], private: false },
  { id: 'C-008', type: 'calendar', date: '2025-08-05', title: 'Product Launch Live Demo', text: 'Keynote demo to 400+ attendees; huge energy boost.', hours: 57, energy: 9, tags: ['launch'], private: false },
  { id: 'C-009', type: 'calendar', date: '2025-08-21', title: 'Partner Integration Sprint', text: 'Intense 2-day pairing with partner team.', hours: 55, energy: 8, tags: ['launch'], private: false },
  { id: 'C-010', type: 'calendar', date: '2025-09-18', title: 'Post-Launch Team Lunch', text: 'Celebrated Q3 milestone.', hours: 39, energy: 8, tags: ['team'], private: false },
  { id: 'C-011', type: 'calendar', date: '2025-11-12', title: 'Annual Career Coaching', text: 'Private 1:1 with executive coach on leadership scope.', hours: 41, energy: 7, tags: ['coaching'], private: true },
  { id: 'C-012', type: 'calendar', date: '2025-12-10', title: 'Year-End Demo Day', text: 'Showcased Q4 automation wins.', hours: 38, energy: 8, tags: ['demo'], private: false },

  // Expenses (12) — none in March or October
  { id: 'E-001', type: 'expense', date: '2025-01-10', title: 'Gym & Running Shoes', text: 'Annual fitness investment ($180).', amount: 180, tags: ['health'], private: false },
  { id: 'E-002', type: 'expense', date: '2025-02-14', title: 'Ergonomic Keyboard', text: 'Split mechanical keyboard for wrist comfort ($240).', amount: 240, tags: ['workspace'], private: false },
  { id: 'E-003', type: 'expense', date: '2025-04-18', title: 'Late-Night Takeout Spike', text: 'Ordered delivery 9 times during crunch ($310).', amount: 310, tags: ['crunch'], private: false },
  { id: 'E-004', type: 'expense', date: '2025-05-11', title: 'Caffeine & Convenience Meals', text: 'Burnout convenience spending jumped 2x ($420).', amount: 420, tags: ['burnout'], private: false },
  { id: 'E-005', type: 'expense', date: '2025-05-25', title: 'Private Medical Co-Pay', text: 'Stress-related checkup and lab work ($150).', amount: 150, tags: ['health'], private: true },
  { id: 'E-006', type: 'expense', date: '2025-06-08', title: 'Weekend Cabin Reset', text: '2-night offline cabin stay ($360).', amount: 360, tags: ['recovery'], private: false },
  { id: 'E-007', type: 'expense', date: '2025-07-14', title: 'AI Dev Tools Subscription', text: 'Annual coding & writing assistant ($200).', amount: 200, tags: ['tools'], private: false },
  { id: 'E-008', type: 'expense', date: '2025-08-09', title: 'Launch Celebration Dinner', text: 'Hosted dinner after v2 launch ($195).', amount: 195, tags: ['launch'], private: false },
  { id: 'E-009', type: 'expense', date: '2025-09-04', title: 'Design Systems Course', text: 'Self-paced UI architecture workshop ($290).', amount: 290, tags: ['learning'], private: false },
  { id: 'E-010', type: 'expense', date: '2025-11-03', title: 'Noise-Cancelling Headphones', text: 'Deep-work upgrade ($320).', amount: 320, tags: ['focus'], private: false },
  { id: 'E-011', type: 'expense', date: '2025-11-26', title: 'Unused SaaS Subscriptions', text: 'Audited and cancelled 4 forgotten tools ($140).', amount: 140, tags: ['audit'], private: false },
  { id: 'E-012', type: 'expense', date: '2025-12-12', title: 'Holiday Gifts', text: 'Family holiday budget ($450).', amount: 450, tags: ['family'], private: false },

  // Project Logs (10) — none in March or October
  { id: 'P-001', type: 'project', date: '2025-01-28', title: 'v2 Core Pipeline Spec', text: 'Delivered architecture RFC on schedule.', hours: 41, energy: 8, tags: ['v2'], private: false },
  { id: 'P-002', type: 'project', date: '2025-02-24', title: 'Auth & Permissions Refactor', text: 'Reduced auth bugs by 60%.', hours: 43, energy: 7, tags: ['security'], private: false },
  { id: 'P-003', type: 'project', date: '2025-04-28', title: 'Legacy Migration Delays', text: 'Unplanned client hotfixes pushed milestone by 2 weeks.', hours: 50, energy: 4, tags: ['scope'], private: false },
  { id: 'P-004', type: 'project', date: '2025-05-19', title: 'Incident Backlog Cleanup', text: 'Closed 19 urgent tickets during peak burnout.', hours: 60, energy: 2, tags: ['burnout'], private: false },
  { id: 'P-005', type: 'project', date: '2025-06-27', title: 'Automated CI Checks', text: 'Cut deploy time from 25m to 4m.', hours: 40, energy: 7, tags: ['automation'], private: false },
  { id: 'P-006', type: 'project', date: '2025-07-30', title: 'Beta Release Candidate', text: 'Zero P0 bugs in 10-day beta.', hours: 46, energy: 8, tags: ['launch'], private: false },
  { id: 'P-007', type: 'project', date: '2025-08-14', title: 'v2.0 Public Launch', text: 'Shipped on target; 2,400 active users in week 1.', hours: 58, energy: 9, tags: ['launch'], private: false },
  { id: 'P-008', type: 'project', date: '2025-09-22', title: 'Performance Tuning Pass', text: 'Cut p95 latency by 42%.', hours: 39, energy: 7, tags: ['perf'], private: false },
  { id: 'P-009', type: 'project', date: '2025-11-18', title: 'Weekly Report Automator', text: 'Saved 3h/week of manual status updates.', hours: 42, energy: 8, tags: ['automation'], private: false },
  { id: 'P-010', type: 'project', date: '2025-12-14', title: '2026 Technical Roadmap', text: 'Published Q1-Q2 priorities with explicit buffer.', hours: 37, energy: 8, tags: ['planning'], private: false },

  // Retros (4)
  { id: 'R-001', type: 'retro', date: '2025-04-01', title: 'Q1 Retro', text: 'Strong start when protecting mornings; March travel caused a logging gap.', energy: 7, hours: 42, tags: ['q1'], private: false },
  { id: 'R-002', type: 'retro', date: '2025-06-30', title: 'Q2 Retro', text: 'May proved that unscheduled scope + 18 meetings/wk causes severe burnout.', energy: 4, hours: 55, tags: ['q2', 'burnout'], private: false },
  { id: 'R-003', type: 'retro', date: '2025-09-29', title: 'Q3 Retro', text: 'August launch showed high hours are sustainable briefly when purpose and autonomy are high.', energy: 8, hours: 50, tags: ['q3', 'launch'], private: false },
  { id: 'R-004', type: 'retro', date: '2025-12-17', title: 'Q4 & Annual Retro', text: 'Automation and No-Meeting Wednesdays were the highest-ROI habits of 2025.', energy: 8, hours: 39, tags: ['q4'], private: false },
];

export const SAMPLE_TEAM_YEAR = [
  { id: 'J-101', type: 'journal', date: '2025-01-15', title: 'Team Kickoff', text: 'Aligned 6-person squad on reliability and v2 delivery.', energy: 8, hours: 40, tags: ['alignment'], private: false },
  { id: 'J-102', type: 'journal', date: '2025-02-18', title: 'Pairing Fridays', text: 'Cross-functional pairing reduced PR review wait time by half.', energy: 8, hours: 42, tags: ['collaboration'], private: false },
  { id: 'J-103', type: 'journal', date: '2025-03-10', title: 'March Offsite Note', text: 'Only one note logged during team offsite week.', energy: 7, hours: 40, tags: ['offsite'], private: false },
  { id: 'J-104', type: 'journal', date: '2025-04-20', title: 'Support Load Rising', text: 'Interrupt rotation eating into sprint capacity.', energy: 5, hours: 47, tags: ['support'], private: false },
  { id: 'J-105', type: 'journal', date: '2025-05-12', title: 'Team Burnout Alert', text: 'Two engineers flagged fatigue from on-call + feature crunch.', energy: 3, hours: 58, tags: ['burnout'], private: false },
  { id: 'J-106', type: 'journal', date: '2025-05-24', title: 'Confidential 1:1 Feedback', text: 'Team member shared personal caregiver strain; adjusted schedule.', energy: 3, hours: 54, tags: ['1on1'], private: true },
  { id: 'J-107', type: 'journal', date: '2025-06-15', title: 'Cool-down Sprint', text: 'Paused new features for 2 weeks to pay down tech debt.', energy: 7, hours: 39, tags: ['recovery'], private: false },
  { id: 'J-108', type: 'journal', date: '2025-07-19', title: 'Launch Readiness', text: 'Load tests passed; team energized for August release.', energy: 8, hours: 44, tags: ['launch'], private: false },
  { id: 'J-109', type: 'journal', date: '2025-08-11', title: 'Launch Week High', text: 'Long hours shipping v2 together, celebratory war-room.', energy: 9, hours: 55, tags: ['launch'], private: false },
  { id: 'J-110', type: 'journal', date: '2025-09-14', title: 'Post-Launch Retro', text: 'Strong customer adoption; agreed to cap WIP at 3.', energy: 7, hours: 40, tags: ['wip'], private: false },
  { id: 'J-111', type: 'journal', date: '2025-11-10', title: 'Q4 Automation Push', text: 'Cut manual QA cycle by 50%.', energy: 8, hours: 41, tags: ['automation'], private: false },
  { id: 'J-112', type: 'journal', date: '2025-12-12', title: 'Year-End Team Celebration', text: 'Zero P1 incidents in Q4; highest retention score.', energy: 9, hours: 38, tags: ['wins'], private: false },
  { id: 'C-101', type: 'calendar', date: '2025-05-14', title: 'Cross-Team Sync Overload', text: 'Team averaged 16h/week in meetings.', energy: 3, hours: 57, tags: ['meetings'], private: false },
  { id: 'C-102', type: 'calendar', date: '2025-08-08', title: 'All-Hands Launch Demo', text: 'Whole squad presented live.', energy: 9, hours: 54, tags: ['launch'], private: false },
  { id: 'P-101', type: 'project', date: '2025-05-20', title: 'Incident Spike', text: '14 customer-facing alerts in May.', energy: 3, hours: 59, tags: ['incidents'], private: false },
  { id: 'P-102', type: 'project', date: '2025-08-15', title: 'v2 GA Release', text: 'Shipped on time with 99.98% uptime.', energy: 9, hours: 56, tags: ['launch'], private: false },
  { id: 'R-101', type: 'retro', date: '2025-06-30', title: 'H1 Team Retro', text: 'Need dedicated interrupt shield to prevent May-style burnout.', energy: 5, hours: 48, tags: ['retro'], private: false },
  { id: 'R-102', type: 'retro', date: '2025-12-15', title: 'Annual Team Retro', text: 'Cool-down sprints + WIP limits transformed H2 morale.', energy: 8, hours: 40, tags: ['retro'], private: false },
];

/**
 * Returns a fresh cloned copy of the requested sample dataset.
 * @param {'individual' | 'team'} mode
 * @returns {Array<object>}
 */
export function getSampleYear(mode = 'individual') {
  const source = mode === 'team' ? SAMPLE_TEAM_YEAR : SAMPLE_INDIVIDUAL_YEAR;
  return source.map((item) => ({ ...item, tags: [...(item.tags || [])] }));
}
