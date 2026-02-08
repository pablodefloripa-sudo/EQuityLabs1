import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

// Model definitions with clean names and diamond costs
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  cost: number; // diamonds per use
  category: 'economy' | 'standard' | 'premium' | 'elite';
  description: string;
}

export const AI_MODELS: AIModel[] = [
  // Economy (1-5 💎)
  { id: 'meta-llama/llama-3.2-3b-instruct:free', name: 'Llama 3.2 3B', provider: 'Meta', cost: 1, category: 'economy', description: 'Ultra rápido y económico' },
  { id: 'meta-llama/llama-3.1-8b-instruct', name: 'Llama 3.1 8B', provider: 'Meta', cost: 3, category: 'economy', description: 'Balance velocidad/calidad' },
  { id: 'google/gemma-2-9b-it', name: 'Gemma 2 9B', provider: 'Google', cost: 3, category: 'economy', description: 'Eficiente y versátil' },
  { id: 'mistralai/mistral-7b-instruct', name: 'Mistral 7B', provider: 'Mistral', cost: 2, category: 'economy', description: 'Compacto pero potente' },
  { id: 'qwen/qwen-2-7b-instruct', name: 'Qwen 2 7B', provider: 'Alibaba', cost: 2, category: 'economy', description: 'Multilingüe optimizado' },
  
  // Standard (10-25 💎)
  { id: 'meta-llama/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', provider: 'Meta', cost: 15, category: 'standard', description: 'Gran capacidad de razonamiento' },
  { id: 'mistralai/mixtral-8x7b-instruct', name: 'Mixtral 8x7B', provider: 'Mistral', cost: 10, category: 'standard', description: 'MoE para tareas complejas' },
  { id: 'google/gemini-flash-1.5', name: 'Gemini Flash 1.5', provider: 'Google', cost: 12, category: 'standard', description: 'Rápido con visión' },
  { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku', provider: 'Anthropic', cost: 15, category: 'standard', description: 'Conciso y preciso' },
  { id: 'openai/gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'OpenAI', cost: 10, category: 'standard', description: 'Clásico confiable' },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', provider: 'DeepSeek', cost: 8, category: 'standard', description: 'Lógica avanzada' },
  { id: 'deepseek/deepseek-coder', name: 'DeepSeek Coder', provider: 'DeepSeek', cost: 8, category: 'standard', description: 'Especialista en código' },
  { id: 'qwen/qwen-2.5-coder-32b-instruct', name: 'Qwen 2.5 Coder 32B', provider: 'Alibaba', cost: 12, category: 'standard', description: 'Programación experta' },
  { id: 'cohere/command-r', name: 'Command R', provider: 'Cohere', cost: 10, category: 'standard', description: 'RAG optimizado' },
  { id: 'perplexity/llama-3.1-sonar-large-128k-online', name: 'Sonar Large', provider: 'Perplexity', cost: 20, category: 'standard', description: 'Búsqueda web integrada' },
  
  // Premium (50-75 💎)
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', cost: 50, category: 'premium', description: 'GPT-4 optimizado' },
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', cost: 60, category: 'premium', description: 'Creativo y analítico' },
  { id: 'google/gemini-pro-1.5', name: 'Gemini Pro 1.5', provider: 'Google', cost: 55, category: 'premium', description: 'Contexto masivo 1M' },
  { id: 'mistralai/mistral-large', name: 'Mistral Large', provider: 'Mistral', cost: 50, category: 'premium', description: 'Flagship europeo' },
  { id: 'cohere/command-r-plus', name: 'Command R+', provider: 'Cohere', cost: 55, category: 'premium', description: 'Enterprise RAG' },
  { id: 'meta-llama/llama-3.1-405b-instruct', name: 'Llama 3.1 405B', provider: 'Meta', cost: 70, category: 'premium', description: 'Máximo open-source' },
  { id: 'perplexity/llama-3.1-sonar-huge-128k-online', name: 'Sonar Huge', provider: 'Perplexity', cost: 65, category: 'premium', description: 'Búsqueda + 405B' },
  
  // Elite (100 💎)
  { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'OpenAI', cost: 100, category: 'elite', description: 'Multimodal flagship' },
  { id: 'openai/gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'OpenAI', cost: 100, category: 'elite', description: 'Máxima precisión' },
  { id: 'anthropic/claude-3-opus', name: 'Claude 3 Opus', provider: 'Anthropic', cost: 100, category: 'elite', description: 'Razonamiento profundo' },
  { id: 'google/gemini-ultra', name: 'Gemini Ultra', provider: 'Google', cost: 100, category: 'elite', description: 'Flagship Google' },
  { id: 'openai/o1-preview', name: 'o1 Preview', provider: 'OpenAI', cost: 100, category: 'elite', description: 'Chain-of-thought avanzado' },
  { id: 'openai/o1-mini', name: 'o1 Mini', provider: 'OpenAI', cost: 80, category: 'elite', description: 'Razonamiento eficiente' },
  { id: 'anthropic/claude-3.5-sonnet:beta', name: 'Claude 3.5 Sonnet β', provider: 'Anthropic', cost: 75, category: 'elite', description: 'Última versión beta' },
];

// Plan configurations
export const PLANS = {
  Genesis: { dailyCredits: 500, maxCredits: 500 },
  Pro: { dailyCredits: 2000, maxCredits: 5000 },
  Elite: { dailyCredits: 5000, maxCredits: 15000 },
  Enterprise: { dailyCredits: 20000, maxCredits: 50000 },
} as const;

export interface NeuralCreditsState {
  balance: number;
  lastResetDate: string | null;
  planType: keyof typeof PLANS;
  isLoading: boolean;
}

export const useNeuralCredits = () => {
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState<NeuralCreditsState>({
    balance: 500,
    lastResetDate: null,
    planType: 'Genesis',
    isLoading: true,
  });
  const [isDeducting, setIsDeducting] = useState(false);

  // Load credits from database
  const loadCredits = useCallback(async () => {
    if (!user) {
      setState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('diamonds_balance, last_reset_date, plan_type')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        // Check if daily reset is needed
        const lastReset = data.last_reset_date ? new Date(data.last_reset_date) : null;
        const now = new Date();
        const hoursSinceReset = lastReset 
          ? (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60) 
          : 25;

        const planType = (data.plan_type || 'Genesis') as keyof typeof PLANS;
        const plan = PLANS[planType];

        if (hoursSinceReset >= 24) {
          // Reset credits
          const newBalance = plan.dailyCredits;
          await supabase
            .from('profiles')
            .update({ 
              diamonds_balance: newBalance, 
              last_reset_date: now.toISOString() 
            })
            .eq('user_id', user.id);

          setState({
            balance: newBalance,
            lastResetDate: now.toISOString(),
            planType,
            isLoading: false,
          });
        } else {
          setState({
            balance: data.diamonds_balance ?? plan.dailyCredits,
            lastResetDate: data.last_reset_date,
            planType,
            isLoading: false,
          });
        }
      } else {
        // Create profile with default credits
        await supabase
          .from('profiles')
          .upsert({
            user_id: user.id,
            diamonds_balance: 500,
            last_reset_date: new Date().toISOString(),
            plan_type: 'Genesis',
          }, { onConflict: 'user_id' });

        setState({
          balance: 500,
          lastResetDate: new Date().toISOString(),
          planType: 'Genesis',
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Error loading neural credits:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) {
      loadCredits();
    } else {
      setState({
        balance: 500,
        lastResetDate: null,
        planType: 'Genesis',
        isLoading: false,
      });
    }
  }, [isAuthenticated, loadCredits]);

  // Check if user can afford a model
  const canAfford = useCallback((modelId: string): boolean => {
    const model = AI_MODELS.find(m => m.id === modelId);
    if (!model) return false;
    return state.balance >= model.cost;
  }, [state.balance]);

  // Deduct credits for using a model
  const deductCredits = useCallback(async (modelId: string): Promise<boolean> => {
    if (!user) return false;
    
    const model = AI_MODELS.find(m => m.id === modelId);
    if (!model) return false;
    
    if (state.balance < model.cost) return false;

    setIsDeducting(true);
    
    try {
      const newBalance = state.balance - model.cost;
      
      const { error } = await supabase
        .from('profiles')
        .update({ diamonds_balance: newBalance })
        .eq('user_id', user.id);

      if (error) throw error;

      setState(prev => ({ ...prev, balance: newBalance }));
      return true;
    } catch (error) {
      console.error('Error deducting credits:', error);
      return false;
    } finally {
      setIsDeducting(false);
    }
  }, [user, state.balance]);

  // Get percentage for battery display
  const getBalancePercentage = useCallback((): number => {
    const maxCredits = PLANS[state.planType].maxCredits;
    return Math.min(100, (state.balance / maxCredits) * 100);
  }, [state.balance, state.planType]);

  return {
    ...state,
    isDeducting,
    canAfford,
    deductCredits,
    getBalancePercentage,
    reloadCredits: loadCredits,
    models: AI_MODELS,
  };
};
