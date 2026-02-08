import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface SendMessageOptions {
  message: string;
  conversationHistory?: Message[];
  selectedModel?: string;
  agentId?: string;
}

interface AIChatResponse {
  response: string;
  meta?: {
    model: string;
    route: string;
    usage?: {
      prompt_tokens: number;
      completion_tokens: number;
      total_tokens: number;
    };
  };
}

interface UseAIChatReturn {
  sendMessage: (options: SendMessageOptions) => Promise<AIChatResponse>;
  sendSimpleMessage: (message: string, conversationHistory?: Message[]) => Promise<string>;
  isLoading: boolean;
  error: string | null;
}

export const useAIChat = (): UseAIChatReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async (options: SendMessageOptions): Promise<AIChatResponse> => {
    const { message, conversationHistory = [], selectedModel, agentId } = options;
    
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('ai-chat', {
        body: { 
          message,
          conversationHistory: conversationHistory.map(msg => ({
            role: msg.role,
            content: msg.content
          })),
          selectedModel,
          agentId,
        }
      });

      if (fnError) {
        throw new Error(fnError.message || 'Error calling AI service');
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      if (!data?.response) {
        throw new Error('No response received from AI');
      }

      return {
        response: data.response,
        meta: data.meta,
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Backward compatible simple message sender
  const sendSimpleMessage = useCallback(async (
    message: string, 
    conversationHistory: Message[] = []
  ): Promise<string> => {
    const result = await sendMessage({ message, conversationHistory });
    return result.response;
  }, [sendMessage]);

  return {
    sendMessage,
    sendSimpleMessage,
    isLoading,
    error,
  };
};
