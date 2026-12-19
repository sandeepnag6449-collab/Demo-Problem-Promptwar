import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { getSampleYear } from '../data/sample';
import { analyzeYearLocal, computeCoverageSummary } from '../utils/analyze';
import { buildPlanFromInsights, buildStoryCards } from '../utils/plan';

const ReflectContext = createContext(null);

const initialState = {
  entries: getSampleYear('individual'),
  sampleMode: 'individual',
  darkMode: false,
  activeTab: 0,
  apiKey: '',
  aiEngine: 'local',
  geminiInsights: null,
  insightOverrides: {},
  overrideLog: [],
  updateBanner: null,
  qaMessages: [],
  planCustomItems: [],
  planEdits: {},
  deletedPlanIds: [],
  toast: null,
};

function reflectReducer(state, action) {
  switch (action.type) {
    case 'SET_TAB':
      return { ...state, activeTab: action.payload };
    case 'TOGGLE_DARK':
      return { ...state, darkMode: !state.darkMode };
    case 'LOAD_SAMPLE': {
      const mode = action.payload || state.sampleMode;
      return {
        ...state,
        sampleMode: mode,
        entries: getSampleYear(mode),
        geminiInsights: null,
        aiEngine: 'local',
        insightOverrides: {},
        overrideLog: [],
        updateBanner: null,
        qaMessages: [],
        planCustomItems: [],
        planEdits: {},
        deletedPlanIds: [],
      };
    }
    case 'APPEND_ENTRIES':
      return {
        ...state,
        entries: [...state.entries, ...action.payload],
        geminiInsights: null,
      };
    case 'TOGGLE_PRIVATE':
      return {
        ...state,
        entries: state.entries.map((e) =>
          e.id === action.payload ? { ...e, private: !e.private } : e
        ),
        geminiInsights: null,
      };
    case 'SET_API_KEY':
      return { ...state, apiKey: action.payload };
    case 'SET_GEMINI_RESULT':
      return {
        ...state,
        aiEngine: action.payload ? 'gemini' : 'local',
        geminiInsights: action.payload,
      };
    case 'SET_AI_ENGINE':
      return { ...state, aiEngine: action.payload };
    case 'OVERRIDE_INSIGHT': {
      const { insightId, status, title, summary, note, planCount, storyCount } = action.payload;
      const nextOverrides = {
        ...state.insightOverrides,
        [insightId]: {
          status,
          ...(title !== undefined ? { title } : {}),
          ...(summary !== undefined ? { summary } : {}),
          overrideNote: note || '',
        },
      };
      const logEntry = {
        id: `OVR-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        insightId,
        action: status,
        note: note || (status === 'disagreed' ? 'Marked as disagreed (excluded from plan)' : 'Updated insight'),
        timestamp: new Date().toLocaleTimeString(),
      };
      return {
        ...state,
        insightOverrides: nextOverrides,
        overrideLog: [logEntry, ...state.overrideLog],
        updateBanner: {
          planCount,
          storyCount,
          message: `Updated: ${planCount} plan items, ${storyCount} story cards`,
        },
      };
    }
    case 'ADD_QA_MESSAGES':
      return {
        ...state,
        qaMessages: [...state.qaMessages, ...action.payload],
      };
    case 'OVERRIDE_QA_MESSAGE': {
      const { messageId, status, text, note } = action.payload;
      return {
        ...state,
        qaMessages: state.qaMessages.map((m) =>
          m.id === messageId
            ? { ...m, status, text: text ?? m.text, overrideNote: note ?? m.overrideNote }
            : m
        ),
        overrideLog: [
          {
            id: `OVR-${Date.now()}`,
            insightId: messageId,
            action: status,
            note: note || `Q&A answer ${status}`,
            timestamp: new Date().toLocaleTimeString(),
          },
          ...state.overrideLog,
        ],
      };
    }
    case 'ADD_PLAN_ITEM':
      return {
        ...state,
        planCustomItems: [...state.planCustomItems, action.payload],
      };
    case 'EDIT_PLAN_ITEM':
      return {
        ...state,
        planEdits: {
          ...state.planEdits,
          [action.payload.id]: {
            ...(state.planEdits[action.payload.id] || {}),
            ...action.payload.updates,
          },
        },
      };
    case 'DELETE_PLAN_ITEM':
      return {
        ...state,
        planCustomItems: state.planCustomItems.filter((p) => p.id !== action.payload),
        deletedPlanIds: [...state.deletedPlanIds, action.payload],
      };
    case 'SHOW_TOAST':
      return {
        ...state,
        toast: { id: Date.now(), ...action.payload },
      };
    case 'CLEAR_TOAST':
      return { ...state, toast: null };
    default:
      return state;
  }
}

/**
 * Provides global ReflectAI state, derived analytics, plan items, and story cards.
 */
export function ReflectProvider({ children }) {
  const [state, dispatch] = useReducer(reflectReducer, initialState);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  useEffect(() => {
    if (!state.toast) return undefined;
    const timer = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 4500);
    return () => clearTimeout(timer);
  }, [state.toast]);

  const coverage = useMemo(() => computeCoverageSummary(state.entries), [state.entries]);
  const analysis = useMemo(() => analyzeYearLocal(state.entries), [state.entries]);

  const insights = useMemo(() => {
    const base = state.geminiInsights || analysis.insights;
    return base.map((ins) => {
      const ov = state.insightOverrides[ins.id];
      return ov ? { ...ins, ...ov } : ins;
    });
  }, [state.geminiInsights, analysis.insights, state.insightOverrides]);

  const planItems = useMemo(() => {
    const generated = buildPlanFromInsights(insights);
    const combined = [...generated, ...state.planCustomItems].filter(
      (item) => !state.deletedPlanIds.includes(item.id)
    );
    return combined.map((item) =>
      state.planEdits[item.id] ? { ...item, ...state.planEdits[item.id] } : item
    );
  }, [insights, state.planCustomItems, state.deletedPlanIds, state.planEdits]);

  const storyCards = useMemo(
    () => buildStoryCards(analysis.publicEntries, insights, planItems),
    [analysis.publicEntries, insights, planItems]
  );

  const overrideInsight = useCallback(
    (insightId, status, updates = {}) => {
      const simulatedInsights = insights.map((ins) =>
        ins.id === insightId
          ? {
              ...ins,
              status,
              ...(updates.title !== undefined ? { title: updates.title } : {}),
              ...(updates.summary !== undefined ? { summary: updates.summary } : {}),
            }
          : ins
      );
      const nextPlan = buildPlanFromInsights(simulatedInsights).filter(
        (item) => !state.deletedPlanIds.includes(item.id)
      );
      const nextStory = buildStoryCards(analysis.publicEntries, simulatedInsights, nextPlan);

      dispatch({
        type: 'OVERRIDE_INSIGHT',
        payload: {
          insightId,
          status,
          title: updates.title,
          summary: updates.summary,
          note: updates.note,
          planCount: nextPlan.length + state.planCustomItems.length,
          storyCount: nextStory.length,
        },
      });
    },
    [insights, state.deletedPlanIds, state.planCustomItems.length, analysis.publicEntries]
  );

  const value = useMemo(
    () => ({
      state,
      dispatch,
      coverage,
      analysis,
      insights,
      planItems,
      storyCards,
      overrideInsight,
    }),
    [state, coverage, analysis, insights, planItems, storyCards, overrideInsight]
  );

  return <ReflectContext.Provider value={value}>{children}</ReflectContext.Provider>;
}

/**
 * Hook to access ReflectAI context.
 */
export function useReflect() {
  const ctx = useContext(ReflectContext);
  if (!ctx) throw new Error('useReflect must be used inside ReflectProvider');
  return ctx;
}
