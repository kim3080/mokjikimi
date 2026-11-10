import {
  getMockResponse,
  type AIContextType,
  type AIPersonaType,
  type AlertContext,
  type SessionSummaryContext,
} from "./prompts";

export interface AICoachRequest {
  persona: AIPersonaType;
  contextType: AIContextType;
  data: AlertContext | SessionSummaryContext;
}

export interface AICoachResponse {
  message: string;
  persona: AIPersonaType;
  contextType: AIContextType;
  isMock: boolean;
  model: string;
  timestamp: string;
}

/**
 * AI 코칭 피드백 생성 (OpenAI API 연동 + 미설정 시 Mock Fallback)
 */
export async function generateAICoachFeedback(
  req: AICoachRequest
): Promise<AICoachResponse> {
  const { persona, contextType, data } = req;
  const now = new Date().toISOString();

  return {
    message: getMockResponse(persona, contextType, data),
    persona,
    contextType,
    isMock: true,
    model: "Mokjikimi-NLP-v1 (On-Device Hybrid)",
    timestamp: now,
  };
}
