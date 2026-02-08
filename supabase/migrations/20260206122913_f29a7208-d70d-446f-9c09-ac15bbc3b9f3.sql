-- Create leads_enterprise table for Enterprise form submissions
CREATE TABLE public.leads_enterprise (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users,
  company_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_name TEXT,
  phone TEXT,
  selected_modules TEXT[] NOT NULL DEFAULT '{}',
  additional_users INTEGER DEFAULT 0,
  monthly_cost NUMERIC(10, 2),
  notes TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.leads_enterprise ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert leads (for unauthenticated users too)
CREATE POLICY "Anyone can submit enterprise leads"
ON public.leads_enterprise
FOR INSERT
WITH CHECK (true);

-- Users can view their own leads if authenticated
CREATE POLICY "Users can view own enterprise leads"
ON public.leads_enterprise
FOR SELECT
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_leads_enterprise_updated_at
BEFORE UPDATE ON public.leads_enterprise
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();