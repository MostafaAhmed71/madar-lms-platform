import { apiWithAuth } from "./client";

export interface ExamQuestion {
  id: string;
  text: string;
  type: string;
  optionA: string | null;
  optionB: string | null;
  optionC: string | null;
  optionD: string | null;
}

export const examApi = {
  get: (token: string, examId: string) =>
    apiWithAuth<{ exam: Record<string, unknown>; questions: ExamQuestion[] }>(
      `/api/exams/${examId}`,
      token
    ),

  submit: (token: string, examId: string, answers: Record<string, string>) =>
    apiWithAuth<{
      score: number;
      passed: boolean;
      passScore: number;
      review: unknown[];
    }>(`/api/exams/${examId}/submit`, token, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),

  result: (token: string, examId: string) =>
    apiWithAuth<{
      score: number;
      passed: boolean;
      passScore: number;
      examTitle: string;
      review: {
        questionId: string;
        text: string;
        selected: string;
        correct: string;
        isCorrect: boolean;
        explanation: string | null;
      }[];
    }>(`/api/exams/${examId}/result`, token),
};
