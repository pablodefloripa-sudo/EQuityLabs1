import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, AlertTriangle, FolderOpen, Plus, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAIChat } from '@/hooks/useAIChat';
import { useNeuralCredits, AI_MODELS } from '@/hooks/useNeuralCredits';
import { useChatHistory } from '@/hooks/useChatHistory';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface NeuralChatInterfaceProps {
  selectedModel: string;
  onModelChange: (modelId: string) => void;
}

export const NeuralChatInterface = ({ 
  selectedModel, 
  onModelChange 
}: NeuralChatInterfaceProps) => {
  const [inputValue, setInputValue] = useState('');
  const [showProjects, setShowProjects] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { sendMessage, isLoading: aiLoading } = useAIChat();
  const { 
    balance, 
    canAfford, 
    deductCredits, 
    isDeducting,
    reloadCredits 
  } = useNeuralCredits();
  
  const {
    projects,
    currentProjectId,
    setCurrentProjectId,
    createProject,
    addMessage,
    getCurrentMessages,
    deleteProject,
  } = useChatHistory();

  const messages = getCurrentMessages();
  const currentModel = AI_MODELS.find(m => m.id === selectedModel) || AI_MODELS[0];

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!inputValue.trim() || aiLoading) return;

    // Check if user can afford the model
    if (!canAfford(selectedModel)) {
      toast({
        title: "⚠️ Insuficiente Energía Neural",
        description: `Necesitas ${currentModel.cost} 💎 pero solo tienes ${balance}. Actualiza tu Plan o elige un modelo más económico.`,
        variant: "destructive",
      });
      return;
    }

    const userContent = inputValue.trim();
    setInputValue('');

    // Save user message to history
    await addMessage('user', userContent);

    try {
      // Deduct credits BEFORE making the API call
      const deductSuccess = await deductCredits(selectedModel);
      if (!deductSuccess) {
        toast({
          title: "Error al procesar créditos",
          description: "No se pudieron deducir los diamantes. Intenta de nuevo.",
          variant: "destructive",
        });
        return;
      }

      // Build conversation history
      const history = messages.map(m => ({ 
        role: m.role as 'user' | 'assistant', 
        content: m.content 
      }));

      // Send message with selected model
      const result = await sendMessage({
        message: userContent,
        conversationHistory: history,
        selectedModel,
      });

      // Save assistant response to history
      await addMessage('assistant', result.response, selectedModel, currentModel.cost);

      // Reload credits to ensure sync
      await reloadCredits();

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Save error message
      await addMessage(
        'assistant', 
        '❌ Error al procesar tu mensaje. Los diamantes no fueron consumidos. Intenta de nuevo.'
      );

      // Refund credits on error
      await reloadCredits();
    }
  }, [
    inputValue, 
    aiLoading, 
    canAfford, 
    selectedModel, 
    balance, 
    currentModel, 
    messages, 
    addMessage, 
    deductCredits, 
    sendMessage, 
    reloadCredits, 
    toast
  ]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewProject = () => {
    createProject('Nuevo Proyecto');
    setShowProjects(false);
  };

  const handleDeleteProject = async (projectId: string) => {
    await deleteProject(projectId);
  };

  const affordable = canAfford(selectedModel);

  return (
    <div className="flex flex-col h-full">
      {/* Projects sidebar toggle */}
      <div className="flex items-center gap-2 mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowProjects(!showProjects)}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          <FolderOpen className="w-3 h-3 mr-1" />
          Proyectos ({projects.length})
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleNewProject}
          className="text-xs text-primary hover:text-primary/80"
        >
          <Plus className="w-3 h-3 mr-1" />
          Nuevo
        </Button>
      </div>

      {/* Projects dropdown */}
      <AnimatePresence>
        {showProjects && projects.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mb-4 overflow-hidden"
          >
            <ScrollArea className="h-32 rounded-lg border border-border/30 bg-zinc-900/50">
              <div className="p-2 space-y-1">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className={cn(
                      "flex items-center justify-between p-2 rounded-lg cursor-pointer",
                      project.id === currentProjectId
                        ? "bg-primary/20 border border-primary/30"
                        : "hover:bg-muted/30"
                    )}
                    onClick={() => {
                      setCurrentProjectId(project.id);
                      setShowProjects(false);
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{project.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {project.messages.length} mensajes
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProject(project.id);
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages area */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="space-y-4 p-2">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center">
                <p className="text-muted-foreground/60 text-sm">
                  Inicia una conversación usando {currentModel.name}
                </p>
                <p className="text-xs text-muted-foreground/40 mt-1">
                  Costo: {currentModel.cost} 💎 por mensaje
                </p>
              </div>
            ) : (
              messages.map((msg, index) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className={cn(
                    "flex",
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] p-3 rounded-xl text-sm",
                      msg.role === 'user'
                        ? 'bg-primary/20 text-foreground/90 border border-primary/30'
                        : 'bg-muted/30 text-foreground/80 border border-border/20'
                    )}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                    {msg.diamonds_cost && (
                      <div className="text-xs text-muted-foreground/50 mt-2 text-right">
                        -{msg.diamonds_cost} 💎
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </div>

      {/* Input area */}
      <div className="mt-4 space-y-2">
        {/* Insufficient credits warning */}
        <AnimatePresence>
          {!affordable && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs"
            >
              <AlertTriangle className="w-3 h-3" />
              <span>
                Insuficiente Energía Neural ({balance} 💎 / {currentModel.cost} 💎 requeridos)
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input field */}
        <div className="flex items-center gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu mensaje..."
            disabled={aiLoading || isDeducting}
            className="flex-1 bg-zinc-900/50 border-border/30 focus-visible:border-primary/50"
          />
          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() || aiLoading || isDeducting || !affordable}
            className={cn(
              "h-10 w-10 rounded-xl",
              affordable 
                ? "bg-primary/20 text-primary hover:bg-primary/30" 
                : "bg-red-500/20 text-red-400"
            )}
          >
            {aiLoading || isDeducting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Cost indicator */}
        <div className="flex items-center justify-between text-xs text-muted-foreground/50">
          <span>Modelo: {currentModel.name}</span>
          <span className={affordable ? "text-cyan-400" : "text-red-400"}>
            {currentModel.cost} 💎 por mensaje
          </span>
        </div>
      </div>
    </div>
  );
};
