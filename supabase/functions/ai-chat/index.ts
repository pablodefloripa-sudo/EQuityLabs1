import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Model routing configuration
const MODELS = {
  greeting: 'meta-llama/llama-3.2-3b-instruct:free',
  default: 'meta-llama/llama-3.1-70b-instruct',
  agents: {
    orquestador: 'meta-llama/llama-3.1-70b-instruct',
    analista: 'google/gemini-flash-1.5',
    escritor: 'anthropic/claude-3-haiku',
    investigador: 'google/gemini-flash-1.5',
    desarrollador: 'deepseek/deepseek-coder',
    disenador: 'openai/gpt-4o-mini',
    revisor: 'anthropic/claude-3-haiku',
    asistente: 'meta-llama/llama-3.1-8b-instruct',
    architect: 'qwen/qwen-2.5-coder-32b-instruct',
    logic: 'deepseek/deepseek-chat',
    recepcionista: 'openai/gpt-4o-mini',
  }
};

// Detect if message is a simple greeting
function isGreeting(message: string): boolean {
  const greetingPatterns = [
    /^hola$/i, /^hi$/i, /^hello$/i, /^hey$/i,
    /^buenos?\s*(días?|tardes?|noches?)$/i,
    /^good\s*(morning|afternoon|evening)$/i,
    /^qué\s*tal$/i, /^cómo\s*estás?$/i, /^saludos?$/i,
  ];
  return greetingPatterns.some(pattern => pattern.test(message.trim()));
}

// Available tools for each agent type
interface AvailableTools {
  gmail: boolean;
  drive: boolean;
  sheets: boolean;
  calendar: boolean;
}

// Check all Google integrations and their scopes
async function checkGoogleIntegrations(supabaseUrl: string, supabaseKey: string, userId: string): Promise<AvailableTools> {
  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data: integration } = await supabase
    .from('user_integrations')
    .select('is_connected, scopes')
    .eq('user_id', userId)
    .eq('provider', 'google')
    .single();
  
  // deno-lint-ignore no-explicit-any
  const integrationData = integration as any;
  
  if (!integrationData?.is_connected) {
    return { gmail: false, drive: false, sheets: false, calendar: false };
  }
  
  const scopes = integrationData.scopes || [];
  const scopeString = scopes.join(' ').toLowerCase();
  
  return {
    gmail: scopeString.includes('gmail') || scopeString.includes('mail.google.com'),
    drive: scopeString.includes('drive'),
    sheets: scopeString.includes('spreadsheets'),
    calendar: scopeString.includes('calendar'),
  };
}

// Format available tools for context
function formatAvailableTools(tools: AvailableTools): string {
  const available: string[] = [];
  if (tools.gmail) available.push('Gmail (leer/enviar correos)');
  if (tools.drive) available.push('Drive (buscar/leer archivos)');
  if (tools.sheets) available.push('Sheets (leer/escribir datos)');
  if (tools.calendar) available.push('Calendar (ver/crear eventos)');
  
  if (available.length === 0) return '';
  return `\n\n**Herramientas activas:** ${available.join(', ')}`;
}

// Detect email intent and extract parameters
interface EmailIntent {
  type: 'send' | 'read' | null;
  to?: string;
  subject?: string;
  body?: string;
  query?: string;
  personName?: string;
}

function detectEmailIntent(message: string): EmailIntent {
  const lowerMsg = message.toLowerCase();
  
  // Send email patterns
  const sendPatterns = [
    /mand[aáe]\s*(un\s*)?(email|correo|mail)/i,
    /envi[aáe]\s*(un\s*)?(email|correo|mail)/i,
    /escrib[eíi]\s*(un\s*)?(email|correo|mail)/i,
    /enviar\s*(email|correo|mail)/i,
    /mandar\s*(email|correo|mail)/i,
  ];
  
  // Read email patterns
  const readPatterns = [
    /qu[eé]\s*(me\s*)?(respondió|contesto|dijo|escribió)/i,
    /respuesta\s*de/i,
    /emails?\s*(de|recibidos?)/i,
    /correos?\s*(de|recibidos?)/i,
    /revisar?\s*(mis\s*)?(emails?|correos?)/i,
    /leer\s*(mis\s*)?(emails?|correos?)/i,
    /mensajes?\s*de/i,
  ];
  
  // Check for send intent
  if (sendPatterns.some(p => p.test(lowerMsg))) {
    const toMatch = message.match(/a\s+(\S+@\S+\.\S+)/i) || 
                    message.match(/para\s+(\S+@\S+\.\S+)/i);
    const personMatch = message.match(/a\s+mi\s+(\w+)/i) ||
                        message.match(/a\s+(\w+)/i);
    
    return {
      type: 'send',
      to: toMatch?.[1],
      personName: personMatch?.[1],
    };
  }
  
  // Check for read intent
  if (readPatterns.some(p => p.test(lowerMsg))) {
    const personMatch = message.match(/(?:de|respondió|contesto)\s+(\w+)/i);
    
    return {
      type: 'read',
      personName: personMatch?.[1],
      query: personMatch ? `from:${personMatch[1]}` : 'in:inbox is:unread',
    };
  }
  
  return { type: null };
}

// Detect Drive intent
interface DriveIntent {
  type: 'search' | 'get' | null;
  query?: string;
  fileId?: string;
}

function detectDriveIntent(message: string): DriveIntent {
  const lowerMsg = message.toLowerCase();
  
  const searchPatterns = [
    /busca(r)?\s*(en\s*)?(drive|archivos?|documentos?)/i,
    /encontra(r)?\s*(en\s*)?(drive|archivos?)/i,
    /qu[eé]\s*archivos?\s*(tengo|hay)/i,
    /archivos?\s*(de|sobre|relacionados?)/i,
  ];
  
  if (searchPatterns.some(p => p.test(lowerMsg))) {
    // Extract search query from message
    const queryMatch = message.match(/(?:sobre|de|llamado|titulado)\s+["']?([^"']+)["']?/i) ||
                       message.match(/buscar?\s+["']?([^"']+)["']?\s+en/i);
    return {
      type: 'search',
      query: queryMatch?.[1] || message.replace(/buscar?\s*(en\s*)?(drive|archivos?|documentos?)/i, '').trim(),
    };
  }
  
  return { type: null };
}

// Detect Sheets intent
interface SheetsIntent {
  type: 'read' | 'write' | null;
  spreadsheetId?: string;
  range?: string;
  query?: string;
}

function detectSheetsIntent(message: string): SheetsIntent {
  const lowerMsg = message.toLowerCase();
  
  const readPatterns = [
    /datos?\s*(de|en)\s*(la\s*)?(hoja|planilla|sheet|excel)/i,
    /leer\s*(la\s*)?(hoja|planilla|sheet)/i,
    /qu[eé]\s*(hay|dice)\s*(en|la)\s*(hoja|planilla)/i,
  ];
  
  if (readPatterns.some(p => p.test(lowerMsg))) {
    // Try to extract spreadsheet ID from URL
    const urlMatch = message.match(/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return {
      type: 'read',
      spreadsheetId: urlMatch?.[1],
      query: message,
    };
  }
  
  return { type: null };
}

// Detect Calendar intent
interface CalendarIntent {
  type: 'list' | 'create' | null;
  summary?: string;
  startTime?: string;
  endTime?: string;
}

function detectCalendarIntent(message: string): CalendarIntent {
  const lowerMsg = message.toLowerCase();
  
  const listPatterns = [
    /qu[eé]\s*(eventos?|reuniones?|citas?)\s*(tengo|hay)/i,
    /mi\s*agenda/i,
    /calendario/i,
    /próxim[oa]s?\s*(eventos?|reuniones?)/i,
  ];
  
  const createPatterns = [
    /crea(r)?\s*(un\s*)?(evento|reunión|cita)/i,
    /agenda(r)?\s*(una?\s*)?(reunión|cita|llamada)/i,
    /programa(r)?\s*(una?\s*)?(reunión|cita)/i,
  ];
  
  if (listPatterns.some(p => p.test(lowerMsg))) {
    return { type: 'list' };
  }
  
  if (createPatterns.some(p => p.test(lowerMsg))) {
    // Try to extract event details
    const summaryMatch = message.match(/(?:llamada|reunión|evento)\s+(?:con|sobre|para)\s+["']?([^"']+)["']?/i);
    return {
      type: 'create',
      summary: summaryMatch?.[1],
    };
  }
  
  return { type: null };
}

// Call Google API functions
async function callGoogleFunction(
  supabaseUrl: string,
  authToken: string,
  functionName: string,
  params: Record<string, unknown>
) {
  const response = await fetch(`${supabaseUrl}/functions/v1/${functionName}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  
  return response.json();
}

// Call gmail-actions edge function
async function callGmailAction(
  supabaseUrl: string,
  authToken: string,
  action: 'send' | 'read',
  params: Record<string, unknown>
) {
  const response = await fetch(`${supabaseUrl}/functions/v1/gmail-actions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action, ...params }),
  });
  
  return response.json();
}

serve(async (req) => {
  console.log('Conectado a OpenRouter');

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, conversationHistory, agentId, selectedModel } = await req.json();

    if (!message) {
      throw new Error('Message is required');
    }

    const openRouterApiKey = Deno.env.get('OPENROUTER_API_KEY');
    
    if (!openRouterApiKey) {
      console.error('CRITICAL: Falta API Key');
      return new Response(
        JSON.stringify({ error: 'Falta API Key' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get auth context
    const authHeader = req.headers.get('Authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    let userId: string | null = null;
    let authToken: string | null = null;
    let availableTools: AvailableTools = { gmail: false, drive: false, sheets: false, calendar: false };
    let userDisplayName = 'Admin';
    
    if (authHeader) {
      authToken = authHeader.replace('Bearer ', '');
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { data: { user } } = await supabase.auth.getUser(authToken);
      userId = user?.id || null;
      
      if (userId) {
        // Check available Google integrations
        availableTools = await checkGoogleIntegrations(supabaseUrl, supabaseKey, userId);
        
        // Get user profile for personalized greeting
        const { data: profile } = await supabase
          .from('profiles')
          .select('display_name')
          .eq('user_id', userId)
          .single();
        
        if (profile?.display_name) {
          userDisplayName = profile.display_name;
        }
      }
    }

    const isFirstMessage = !conversationHistory || conversationHistory.length === 0;
    const isSimpleGreeting = isGreeting(message);

    // Handle contextual greeting with available tools
    if (isFirstMessage && isSimpleGreeting && userId) {
      const toolsList = formatAvailableTools(availableTools);
      const greetingWithTools = toolsList 
        ? `¡Hola ${userDisplayName}! 👋\n\nVeo que tengo acceso a tus integraciones:${toolsList}\n\n¿En qué trabajamos hoy?`
        : `¡Hola ${userDisplayName}! 👋\n\nEstoy listo para ayudarte. Aún no tienes integraciones de Google activas. ¿Quieres conectar Gmail, Drive, Sheets o Calendar?`;
      
      const modelUsed = MODELS.agents.orquestador;
      console.log(`[EQuityLabs] Contextual greeting with tools - Model: ${modelUsed}`);
      
      return new Response(
        JSON.stringify({ 
          response: greetingWithTools,
          meta: {
            model: modelUsed,
            route: 'greeting_with_tools',
            availableTools,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Detect tool intents based on message and agent
    const emailIntent = detectEmailIntent(message);
    const driveIntent = detectDriveIntent(message);
    const sheetsIntent = detectSheetsIntent(message);
    const calendarIntent = detectCalendarIntent(message);

    // Handle Drive actions (Architect agent)
    if (driveIntent.type && availableTools.drive && authToken) {
      console.log(`[EQuityLabs] Drive intent: ${driveIntent.type}`);
      
      const result = await callGoogleFunction(supabaseUrl, authToken, 'google-drive', {
        action: driveIntent.type,
        query: driveIntent.query,
        fileId: driveIntent.fileId,
        maxResults: 10,
      });
      
      if (result.error) {
        return new Response(
          JSON.stringify({
            response: `❌ Error al acceder a Drive: ${result.error}`,
            meta: { action: 'drive_error', model: MODELS.agents.architect }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Format results for AI interpretation
      const filesContext = result.data?.files?.map((f: { name: string; mimeType: string; modifiedTime: string; webViewLink: string }) => 
        `📄 ${f.name} (${f.mimeType.split('.').pop()})\n   Modificado: ${new Date(f.modifiedTime).toLocaleDateString('es')}\n   Link: ${f.webViewLink}`
      ).join('\n\n') || 'No se encontraron archivos';

      const driveMessages = [
        {
          role: 'system',
          content: `Eres el agente Architect de EQuityLabs especializado en arquitectura de sistemas. El usuario buscó en Drive y encontró:\n\n${filesContext}\n\nResume los archivos encontrados y ofrece analizar alguno en detalle si es relevante para el proyecto.`,
        },
        { role: 'user', content: message },
      ];

      const driveResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openRouterApiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://equitylabs.app',
          'X-Title': 'EQuityLabs Dashboard',
        },
        body: JSON.stringify({
          model: MODELS.agents.architect,
          messages: driveMessages,
          max_tokens: 600,
        }),
      });

      const driveData = await driveResponse.json();
      const summary = driveData.choices?.[0]?.message?.content || 'No pude procesar los resultados de Drive.';

      return new Response(
        JSON.stringify({
          response: summary,
          meta: {
            action: 'drive_search',
            model: MODELS.agents.architect,
            fileCount: result.data?.count || 0,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Handle Sheets actions (Logic agent)
    if (sheetsIntent.type && availableTools.sheets && authToken && sheetsIntent.spreadsheetId) {
      console.log(`[EQuityLabs] Sheets intent: ${sheetsIntent.type}`);
      
      const result = await callGoogleFunction(supabaseUrl, authToken, 'google-sheets', {
        action: sheetsIntent.type,
        spreadsheetId: sheetsIntent.spreadsheetId,
        range: sheetsIntent.range || 'A1:Z50',
      });
      
      if (result.error) {
        return new Response(
          JSON.stringify({
            response: `❌ Error al acceder a Sheets: ${result.error}`,
            meta: { action: 'sheets_error', model: MODELS.agents.logic }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const sheetsContext = JSON.stringify(result.data?.values?.slice(0, 20) || [], null, 2);
      
      const sheetsMessages = [
        {
          role: 'system',
          content: `Eres el agente Logic de EQuityLabs especializado en análisis de datos y cálculos. Datos de la hoja:\n\n\`\`\`json\n${sheetsContext}\n\`\`\`\n\nAnaliza estos datos y responde la pregunta del usuario.`,
        },
        { role: 'user', content: message },
      ];

      const sheetsResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openRouterApiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://equitylabs.app',
          'X-Title': 'EQuityLabs Dashboard',
        },
        body: JSON.stringify({
          model: MODELS.agents.logic,
          messages: sheetsMessages,
          max_tokens: 800,
        }),
      });

      const sheetsData = await sheetsResponse.json();
      const analysis = sheetsData.choices?.[0]?.message?.content || 'No pude analizar los datos.';

      return new Response(
        JSON.stringify({
          response: analysis,
          meta: {
            action: 'sheets_read',
            model: MODELS.agents.logic,
            rowCount: result.data?.rowCount || 0,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Handle Calendar actions (Logic agent)
    if (calendarIntent.type && availableTools.calendar && authToken) {
      console.log(`[EQuityLabs] Calendar intent: ${calendarIntent.type}`);
      
      if (calendarIntent.type === 'list') {
        const result = await callGoogleFunction(supabaseUrl, authToken, 'google-calendar', {
          action: 'list',
          maxResults: 10,
        });
        
        if (result.error) {
          return new Response(
            JSON.stringify({
              response: `❌ Error al acceder a Calendar: ${result.error}`,
              meta: { action: 'calendar_error', model: MODELS.agents.logic }
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const eventsContext = result.data?.events?.map((e: { summary: string; start: string; end: string; attendees?: { email: string }[] }) => 
          `📅 **${e.summary}**\n   ${new Date(e.start).toLocaleString('es')} - ${new Date(e.end).toLocaleString('es')}\n   Asistentes: ${e.attendees?.map(a => a.email).join(', ') || 'Solo tú'}`
        ).join('\n\n') || 'No hay eventos próximos';

        return new Response(
          JSON.stringify({
            response: `📆 Tu Agenda\n\n${eventsContext}`,
            meta: {
              action: 'calendar_list',
              model: MODELS.agents.logic,
              eventCount: result.data?.count || 0,
            }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (calendarIntent.type === 'create' && calendarIntent.summary) {
        // For now, delegate to AI to gather more details
        console.log('[EQuityLabs] Calendar create - need more details');
      }
    }

    // Handle Gmail actions (Recepcionista agent)
    if (emailIntent.type && availableTools.gmail && authToken) {
      console.log(`[EQuityLabs] Email intent: ${emailIntent.type}`);
      
      if (emailIntent.type === 'read') {
        const result = await callGoogleFunction(supabaseUrl, authToken, 'gmail-actions', {
          action: 'read',
          query: emailIntent.query,
          maxResults: 5,
        });
        
        if (result.error) {
          return new Response(
            JSON.stringify({
              response: `❌ Error al leer emails: ${result.error}`,
              meta: { action: 'gmail_read_error', model: MODELS.agents.recepcionista }
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const emailContext = result.data?.emails?.map((e: { from: string; subject: string; snippet: string; date: string }) => 
          `De: ${e.from}\nAsunto: ${e.subject}\nFecha: ${e.date}\nPreview: ${e.snippet}`
        ).join('\n---\n') || 'No se encontraron emails';

        const emailMessages = [
          {
            role: 'system',
            content: `Eres el agente Recepcionista de EQuityLabs. Emails encontrados:\n\n${emailContext}\n\nResume estos emails de forma concisa y profesional.`,
          },
          { role: 'user', content: message },
        ];

        const emailResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openRouterApiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://equitylabs.app',
            'X-Title': 'EQuityLabs Dashboard',
          },
          body: JSON.stringify({
            model: MODELS.agents.recepcionista,
            messages: emailMessages,
            max_tokens: 500,
          }),
        });

        const emailData = await emailResponse.json();
        const summary = emailData.choices?.[0]?.message?.content || 'No pude procesar los emails.';

        return new Response(
          JSON.stringify({
            response: summary,
            meta: {
              action: 'gmail_read',
              model: MODELS.agents.recepcionista,
              emailCount: result.data?.count || 0,
            }
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (emailIntent.type === 'send' && emailIntent.to) {
        const result = await callGoogleFunction(supabaseUrl, authToken, 'gmail-actions', {
          action: 'send',
          to: emailIntent.to,
          subject: emailIntent.subject || 'Mensaje desde EQuityLabs',
          body: emailIntent.body || message,
        });

        if (result.success) {
          return new Response(
            JSON.stringify({
              response: `✅ Email enviado\n\n📬 Destinatario: ${emailIntent.to}\n🆔 ID: ${result.data.messageId}`,
              meta: {
                action: 'gmail_sent',
                model: MODELS.agents.recepcionista,
                messageId: result.data.messageId,
              }
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }
    }

    // Standard AI chat flow with model signature
    let modelToUse: string;
    let routingReason: string;

    // Priority: user-selected model > agent-specific > greeting > default
    if (selectedModel) {
      modelToUse = selectedModel;
      routingReason = 'user_selected';
    } else if (isFirstMessage && isSimpleGreeting) {
      modelToUse = MODELS.greeting;
      routingReason = 'greeting';
    } else if (agentId && MODELS.agents[agentId as keyof typeof MODELS.agents]) {
      modelToUse = MODELS.agents[agentId as keyof typeof MODELS.agents];
      routingReason = `agent:${agentId}`;
    } else {
      modelToUse = MODELS.default;
      routingReason = 'default';
    }

    console.log(`[EQuityLabs] Routing: ${routingReason} -> Model: ${modelToUse}`);

    // Build context with available tools
    const toolsInfo = formatAvailableTools(availableTools);
    const equityLabsContext = `
Eres el asistente principal de EQuityLabs, una plataforma de control de misiones y proyectos de alto rendimiento.

## Tu Identidad
- Nombre: EQuityLabs AI Assistant
- Rol: Asistente ejecutivo para análisis de datos, gestión de proyectos y toma de decisiones estratégicas
- Tono: Profesional, conciso, orientado a resultados

## Capacidades Activas${toolsInfo || '\n- Sin integraciones de Google activas'}

## Agentes Especializados
- Architect: Busca en Drive, analiza arquitectura de proyectos
- Logic: Lee Sheets, crea eventos en Calendar, cálculos complejos
- Recepcionista: Gestiona emails de Gmail

## Reglas
- Siempre responde en español
- Sé breve y directo (máximo 2-3 párrafos)
- Si te preguntan quién eres, di que eres el asistente de EQuityLabs
- NO uses asteriscos para enfatizar texto, usa lenguaje directo
- NO menciones el modelo de IA que usas
${agentId ? `\n## Modo Agente Activo: ${agentId}` : ''}
`;

    const messages = [
      { role: 'system', content: equityLabsContext },
      ...(conversationHistory || []),
      { role: 'user', content: message },
    ];

    const requestBody = {
      model: modelToUse,
      messages,
      max_tokens: 500,
      temperature: 0.7,
    };

    console.log(`[EQuityLabs] Sending to OpenRouter: model=${modelToUse}, messages=${messages.length}`);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openRouterApiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://equitylabs.app',
        'X-Title': 'EQuityLabs Dashboard',
      },
      body: JSON.stringify(requestBody),
    });

    const responseText = await response.text();
    console.log(`[EQuityLabs] OpenRouter response status: ${response.status}`);

    if (!response.ok) {
      console.error('[EQuityLabs] OpenRouter error:', responseText);
      
      if (response.status === 401) {
        return new Response(
          JSON.stringify({ error: 'OPENROUTER_API_KEY is invalid.' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'OpenRouter account has no funds.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'OpenRouter rate limit exceeded.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      let errorMessage = `OpenRouter error ${response.status}`;
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.error?.message || errorMessage;
      } catch {
        // Use default
      }
      
      return new Response(
        JSON.stringify({ error: errorMessage }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      console.error('[EQuityLabs] Failed to parse response:', responseText);
      return new Response(
        JSON.stringify({ error: 'Invalid response format from OpenRouter' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const assistantMessage = data.choices?.[0]?.message?.content;

    if (!assistantMessage) {
      console.error('[EQuityLabs] No content in response:', JSON.stringify(data));
      return new Response(
        JSON.stringify({ error: 'OpenRouter returned empty response.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (data.usage) {
      console.log(`[EQuityLabs] Usage - Model: ${modelToUse}, Tokens: ${data.usage.total_tokens}`);
    }

    return new Response(
      JSON.stringify({ 
        response: assistantMessage,
        meta: {
          model: modelToUse,
          route: routingReason,
          availableTools,
          usage: data.usage || null
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('[EQuityLabs] Critical error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
