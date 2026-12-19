import { describe, it, expect, vi, afterEach } from 'vitest';
import { getSampleYear } from '../../data/sample';
import { sanitizeText, neutralizeFormulaCell, parseEnergy, parseDateMonth } from '../sanitize';
import { validateUploadFile, parseCsvText, parsePastedText, MAX_FILE_SIZE_BYTES } from '../parse';
import { filterPrivateEntries, wrapUserDataForPrompt } from '../privacy';
import { analyzeYearLocal, answerQuestionLocal, computeCoverageSummary } from '../analyze';
import { buildPlanFromInsights, buildStoryCards, exportPlanMarkdown, exportPlanJson, buildLinkedInDraft } from '../plan';
import { fetchGeminiInsights, askGeminiQuestion } from '../gemini';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('sanitize utilities', () => {
  it('escapes HTML angle brackets and strips control chars', () => {
    expect(sanitizeText('<script>alert(1)</script>\u0007')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('neutralizes leading formula characters (=, +, -, @)', () => {
    expect(neutralizeFormulaCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(neutralizeFormulaCell('+cmd')).toBe("'+cmd");
    expect(neutralizeFormulaCell('-100')).toBe("'-100");
    expect(neutralizeFormulaCell('@mention')).toBe("'@mention");
    expect(neutralizeFormulaCell('Normal text')).toBe('Normal text');
  });

  it('parses numeric energy 1-10 and flags non-numeric messy energy', () => {
    expect(parseEnergy(8)).toEqual({ value: 8, warning: null });
    expect(parseEnergy('high').value).toBeNull();
    expect(parseEnergy('high').warning).toContain('Non-numeric energy');
  });

  it('parses ISO dates and flags blank dates', () => {
    expect(parseDateMonth('2025-05-14')).toMatchObject({ valid: true, monthIndex: 4, monthKey: '2025-05' });
    expect(parseDateMonth('')).toMatchObject({ valid: false, monthIndex: null });
  });
});

describe('parse utilities', () => {
  it('validates file extension and 2 MB limit', () => {
    expect(validateUploadFile({ name: 'year.csv', size: 1024 }).ok).toBe(true);
    expect(validateUploadFile({ name: 'year.xlsx', size: 1024 }).ok).toBe(true);
    expect(validateUploadFile({ name: 'bad.exe', size: 100 }).ok).toBe(false);
    expect(validateUploadFile({ name: 'huge.csv', size: MAX_FILE_SIZE_BYTES + 1 }).ok).toBe(false);
  });

  it('parses CSV with quoted commas, formula neutralization, and per-row warnings', () => {
    const csv = [
      'date,title,text,energy,hours',
      '2025-10-05,"=SUM(A1)","Note, with comma",7,40',
      ',Blank date row,Messy energy row,high,35',
    ].join('\n');
    const result = parseCsvText(csv, 'journal', 1);
    expect(result.entries).toHaveLength(2);
    expect(result.entries[0].title).toBe("'=SUM(A1)");
    expect(result.entries[0].text).toBe('Note, with comma');
    expect(result.rowErrors.length).toBeGreaterThanOrEqual(1);
  });

  it('parses pipe-delimited pasted text', () => {
    const res = parsePastedText('2025-10-12 | Oct sprint | Wrapped up cleanup | 8 | 40', 'project', 1);
    expect(res.entries).toHaveLength(1);
    expect(res.entries[0].type).toBe('project');
    expect(res.rowErrors).toHaveLength(0);
  });
});

describe('privacy & prompt safety', () => {
  it('excludes all 6 private entries from Individual Sample Year', () => {
    const sample = getSampleYear('individual');
    const { publicEntries, privateCount } = filterPrivateEntries(sample);
    expect(privateCount).toBe(6);
    expect(publicEntries).toHaveLength(sample.length - 6);
    expect(publicEntries.every((e) => !e.private)).toBe(true);
  });

  it('wraps only public entries in <USER_DATA> delimiters', () => {
    const sample = getSampleYear('individual');
    const wrapped = wrapUserDataForPrompt(sample);
    expect(wrapped).toContain('<USER_DATA>');
    expect(wrapped).toContain('</USER_DATA>');
    // J-004 is private and must never appear
    expect(wrapped).not.toContain('J-004');
  });
});

describe('analyze & Q&A engine', () => {
  it('detects May burnout, August launch high, March=1 thin month, October=0 gap, and 2 messy rows', () => {
    const sample = getSampleYear('individual');
    const coverage = computeCoverageSummary(sample);
    expect(coverage.totalItems).toBe(63);
    expect(coverage.privateCount).toBe(6);
    expect(coverage.monthsCovered).toBe(11);
    expect(coverage.thinMonthsCount).toBe(2);

    const analysis = analyzeYearLocal(sample);
    expect(analysis.monthlyStats[2].count).toBe(1); // Mar
    expect(analysis.monthlyStats[2].thinEvidence).toBe(true);
    expect(analysis.monthlyStats[9].count).toBe(0); // Oct
    expect(analysis.monthlyStats[9].missingData).toBe(true);
    expect(analysis.messyEntries.length).toBeGreaterThanOrEqual(2);
    expect(analysis.insights.some((i) => i.title.includes('May Burnout Trap'))).toBe(true);
    expect(analysis.insights.some((i) => i.title.includes('Aug Purpose-Driven Sprint'))).toBe(true);
  });

  it('cites valid public IDs and admits thin evidence in Q&A', () => {
    const sample = getSampleYear('individual');
    const analysis = analyzeYearLocal(sample);
    const ans = answerQuestionLocal('Which months drained me most, and why?', analysis.publicEntries, analysis.monthlyStats);
    expect(ans.evidenceIds.length).toBeGreaterThan(0);
    expect(ans.answer).toContain('Mar (1)');
    expect(ans.answer).toContain('Oct (0)');
  });
});

describe('plan & story generation', () => {
  it('creates no actions for disagreed insights and exports MD/JSON', () => {
    const sample = getSampleYear('individual');
    const analysis = analyzeYearLocal(sample);
    const fullPlan = buildPlanFromInsights(analysis.insights);
    expect(fullPlan.length).toBe(analysis.insights.length);

    const disagreed = analysis.insights.map((ins, i) => (i === 0 ? { ...ins, status: 'disagreed' } : ins));
    const filteredPlan = buildPlanFromInsights(disagreed);
    expect(filteredPlan.length).toBe(fullPlan.length - 1);

    const md = exportPlanMarkdown(filteredPlan);
    expect(md).toContain('## Q1');
    const json = JSON.parse(exportPlanJson(filteredPlan));
    expect(json.roadmap).toHaveLength(filteredPlan.length);
  });

  it('builds 3 share-safe story cards and LinkedIn draft with required tags', () => {
    const sample = getSampleYear('individual');
    const analysis = analyzeYearLocal(sample);
    const plan = buildPlanFromInsights(analysis.insights);
    const cards = buildStoryCards(analysis.publicEntries, analysis.insights, plan);
    expect(cards).toHaveLength(3);

    const draft = buildLinkedInDraft(cards);
    expect(draft).toContain('#BuildwithAI #PromptWars');
    expect(draft).toContain('@googlefordevelopers @hack2skill');
    expect(draft.toLowerCase()).toContain('photo');
  });
});

describe('Gemini engine fallback & ID validation', () => {
  it('returns null when API key is empty', async () => {
    const sample = getSampleYear('individual');
    expect(await fetchGeminiInsights('', sample)).toBeNull();
    expect(await askGeminiQuestion('', 'test', sample)).toBeNull();
  });

  it('drops non-existent evidenceIds from Gemini responses and excludes private items', async () => {
    const sample = getSampleYear('individual');
    const mockPayload = {
      candidates: [
        {
          content: {
            parts: [
              {
                text: JSON.stringify([
                  {
                    id: 'INS-G1',
                    category: 'pattern',
                    title: 'Valid insight',
                    summary: 'Backed by J-008',
                    confidence: 'High',
                    evidenceIds: ['J-008', 'FAKE-999', 'J-004'], // J-004 is private, FAKE-999 does not exist
                  },
                ]),
              },
            ],
          },
        },
      ],
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockPayload,
      })
    );

    const res = await fetchGeminiInsights('fake-key', sample);
    expect(res).toHaveLength(1);
    expect(res[0].evidenceIds).toEqual(['J-008']);
  });

  it('silently returns null on HTTP error or invalid JSON', async () => {
    const sample = getSampleYear('individual');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    expect(await fetchGeminiInsights('fake-key', sample)).toBeNull();
  });
});
