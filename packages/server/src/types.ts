export interface Suggestion {
  sid: string;
  original: string;
  proposed: string;
  rationale: string;
}

export interface Evaluation {
  clarity: number;
  tone: number;
  originality: number;
  comments: string[];
}

export interface Decision {
  id: string;
  action: 'approve' | 'reject';
  original: string;
  proposed: string;
}

export type SuggestionDecision = 'approve' | 'reject' | 'pending';
