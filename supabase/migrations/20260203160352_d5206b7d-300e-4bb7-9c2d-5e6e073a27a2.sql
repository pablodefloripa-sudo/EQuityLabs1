-- Add Neural Credits columns to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS diamonds_balance INTEGER NOT NULL DEFAULT 500,
ADD COLUMN IF NOT EXISTS last_reset_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
ADD COLUMN IF NOT EXISTS plan_type TEXT NOT NULL DEFAULT 'Genesis';

-- Create chat_history table for persistent conversations
CREATE TABLE IF NOT EXISTS public.chat_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  project_id UUID DEFAULT gen_random_uuid(),
  project_name TEXT DEFAULT 'Nuevo Proyecto',
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  model_used TEXT,
  diamonds_cost INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on chat_history
ALTER TABLE public.chat_history ENABLE ROW LEVEL SECURITY;

-- RLS policies for chat_history
CREATE POLICY "Users can view own chat history" 
ON public.chat_history 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat messages" 
ON public.chat_history 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own chat messages" 
ON public.chat_history 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_chat_history_user_project ON public.chat_history(user_id, project_id, created_at DESC);

-- Enable realtime for chat_history
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_history;