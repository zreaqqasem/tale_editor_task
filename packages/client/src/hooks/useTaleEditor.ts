import { useState, useRef, useCallback, createContext, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Suggestion, Evaluation, SuggestionDecision } from '../types';

interface TaleEditorState {
  taleText: string;
  suggestions: Suggestion[];
  decisions: Record<string, SuggestionDecision>;
  evaluation: Evaluation | null;
  hasIterated: boolean;
  iterationCount: number;
  suggestionsStale: boolean;
  loading: 'suggest' | 'apply' | 'submit' | null;
  error: string | null;
}

const initialState: TaleEditorState = {
  taleText: '',
  suggestions: [],
  decisions: {},
  evaluation: null,
  hasIterated: false,
  iterationCount: 0,
  suggestionsStale: false,
  loading: null,
  error: null,
};

export type TaleEditorReturn = ReturnType<typeof useTaleEditor>;

export const TaleEditorContext = createContext<TaleEditorReturn | null>(null);

export function useTaleEditorContext(): TaleEditorReturn {
  const ctx = useContext(TaleEditorContext);
  if (!ctx) throw new Error('useTaleEditorContext must be used within TaleEditorContext.Provider');
  return ctx;
}

export function useTaleEditor() {
  const [state, setState] = useState<TaleEditorState>(initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastActionRef = useRef<(() => void) | null>(null);
  const navigate = useNavigate();

  const setText = useCallback((text: string) => {
    const cleaned = text.replace(/[\n\r]/g, '').slice(0, 1000);
    setState((prev) => ({
      ...prev,
      taleText: cleaned,
      suggestionsStale: prev.suggestions.length > 0,
    }));
  }, []);

  const fetchSuggestions = useCallback(async () => {
    const text = stateRef.current.taleText;
    lastActionRef.current = fetchSuggestions;

    // Abort any in-flight suggest request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((prev) => ({ ...prev, loading: 'suggest', error: null }));

    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to get suggestions');
      }

      const data = await res.json();

      if (!data.suggestions || data.suggestions.length === 0) {
        setState((prev) => ({
          ...prev,
          suggestions: [],
          evaluation: data.evaluation || null,
          decisions: {},
          loading: null,
          error: 'No suggestions available for this text. Try writing a more detailed tale with complete sentences.',
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        suggestions: data.suggestions,
        evaluation: data.evaluation,
        decisions: Object.fromEntries(
          data.suggestions.map((s: Suggestion) => [s.sid, 'pending' as const])
        ),
        hasIterated: true,
        iterationCount: prev.iterationCount + 1,
        suggestionsStale: false,
        loading: null,
        error: null,
      }));
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      setState((prev) => ({ ...prev, loading: null, error: err.message }));
    }
  }, []);

  const getSuggestions = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(fetchSuggestions, 500);
  }, [fetchSuggestions]);

  const decide = useCallback((sid: string, action: 'approve' | 'reject') => {
    setState((prev) => ({
      ...prev,
      decisions: { ...prev.decisions, [sid]: action },
    }));
  }, []);

  const applyDecisions = useCallback(async () => {
    const { taleText, suggestions, decisions } = stateRef.current;
    lastActionRef.current = applyDecisions;
    setState((prev) => ({ ...prev, loading: 'apply', error: null }));

    try {
      const decisionList = suggestions
        .filter((s) => decisions[s.sid] !== 'pending')
        .map((s) => ({
          id: s.sid,
          action: decisions[s.sid] as 'approve' | 'reject',
          original: s.original,
          proposed: s.proposed,
        }));

      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: taleText, decisions: decisionList }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to apply decisions');
      }

      const data = await res.json();
      setState((prev) => ({
        ...prev,
        taleText: data.text,
        suggestions: [],
        decisions: {},
        evaluation: null,
        suggestionsStale: false,
        loading: null,
        error: null,
      }));
    } catch (err: any) {
      setState((prev) => ({ ...prev, loading: null, error: err.message }));
    }
  }, []);

  const submitTale = useCallback(async () => {
    const text = stateRef.current.taleText;
    lastActionRef.current = submitTale;
    setState((prev) => ({ ...prev, loading: 'submit', error: null }));

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit tale');
      }

      setState((prev) => ({ ...prev, loading: null, error: null }));
      navigate('/submitted');
    } catch (err: any) {
      setState((prev) => ({ ...prev, loading: null, error: err.message }));
    }
  }, [navigate]);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const retry = useCallback(() => {
    lastActionRef.current?.();
  }, []);

  const hasDecisionsPending = Object.values(state.decisions).some((d) => d !== 'pending');

  return {
    ...state,
    hasDecisionsPending,
    setText,
    getSuggestions,
    decide,
    applyDecisions,
    submitTale,
    reset,
    retry,
  };
}
