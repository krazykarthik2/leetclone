export interface Question {
  id: number;
  title: string;
  description: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  tags: string[];
  useDriverValidation?: boolean;
  dummyCode?: Record<string, string>;
  driverCode?: Record<string, string>;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export type SubmissionStatus = 
  | 'PENDING'
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'COMPILE_ERROR'
  | 'RUNTIME_ERROR';

export const SubmissionStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  WRONG_ANSWER: 'WRONG_ANSWER',
  TIME_LIMIT_EXCEEDED: 'TIME_LIMIT_EXCEEDED',
  MEMORY_LIMIT_EXCEEDED: 'MEMORY_LIMIT_EXCEEDED',
  COMPILE_ERROR: 'COMPILE_ERROR',
  RUNTIME_ERROR: 'RUNTIME_ERROR'
} as const;

export interface TestCaseResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  status: SubmissionStatus;
  error?: string;
  debugOutput?: string;
  executionTime?: number;
}

export interface Submission {
  id: number;
  code: string;
  language: string;
  status: SubmissionStatus;
  executionTime?: number;
  timestamp: string;
  type: 'RUN' | 'SUBMIT';
  detailedResultsJson?: string;
}
