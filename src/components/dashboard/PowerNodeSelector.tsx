import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Crown, Diamond, Sparkles, ChevronDown, Check, Server, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AI_MODELS, AIModel } from '@/hooks/useNeuralCredits';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PowerNodeSelectorProps {
  selectedModel: string;
  onSelectModel: (modelId: string) => void;
  balance: number;
  className?: string;
}

const categoryConfig = {
  economy: { 
    label: 'Económico', 
    icon: Zap, 
    color: 'text-emerald-400',
    glow: 'shadow-[0_0_15px_hsl(145,80%,50%,0.3)]',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    activeBg: 'bg-emerald-500/20',
  },
  standard: { 
    label: 'Estándar', 
    icon: Sparkles, 
    color: 'text-blue-400',
    glow: 'shadow-[0_0_15px_hsl(210,80%,50%,0.3)]',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    activeBg: 'bg-blue-500/20',
  },
  premium: { 
    label: 'Premium', 
    icon: Diamond, 
    color: 'text-purple-400',
    glow: 'shadow-[0_0_15px_hsl(270,80%,50%,0.3)]',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    activeBg: 'bg-purple-500/20',
  },
  elite: { 
    label: 'Élite', 
    icon: Crown, 
    color: 'text-amber-400',
    glow: 'shadow-[0_0_20px_hsl(40,80%,50%,0.4)]',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    activeBg: 'bg-amber-500/20',
  },
};

const PowerNode = ({
  model,
  isSelected,
  canAfford,
  onClick,
}: {
  model: AIModel;
  isSelected: boolean;
  canAfford: boolean;
  onClick: () => void;
}) => {
  const config = categoryConfig[model.category];
  
  return (
    <motion.button
      onClick={onClick}
      disabled={!canAfford}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-lg text-left",
        "transition-all duration-200 border",
        isSelected 
          ? cn("bg-primary/20 border-primary/50", config.glow)
          : canAfford 
            ? cn("hover:border-primary/30 border-border/20", config.bg)
            : "opacity-40 cursor-not-allowed border-border/10 bg-muted/20"
      )}
      whileHover={canAfford ? { scale: 1.02, x: 4 } : {}}
      whileTap={canAfford ? { scale: 0.98 } : {}}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Status Indicator */}
      <div className={cn(
        "w-2 h-2 rounded-full",
        isSelected 
          ? "bg-primary shadow-[0_0_8px_hsl(var(--primary))]" 
          : canAfford 
            ? cn("bg-muted-foreground/40")
            : "bg-red-500/50"
      )} />
      
      {/* Node Icon */}
      <div className={cn(
        "w-8 h-8 rounded-md flex items-center justify-center",
        isSelected ? config.activeBg : config.bg
      )}>
        <Cpu className={cn("w-4 h-4", config.color)} />
      </div>
      
      {/* Model Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-sm font-medium truncate",
            isSelected ? "text-primary" : "text-foreground/90"
          )}>
            {model.name}
          </span>
          {isSelected && (
            <Check className="w-3 h-3 text-primary flex-shrink-0" />
          )}
        </div>
        <p className="text-xs text-muted-foreground/60 truncate">
          {model.provider} · {model.description}
        </p>
      </div>
      
      {/* Diamond Cost */}
      <div className={cn(
        "flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono font-bold",
        canAfford ? config.bg : "bg-red-500/20",
        canAfford ? config.color : "text-red-400"
      )}>
        <span>{model.cost}</span>
        <span>💎</span>
      </div>
    </motion.button>
  );
};

export const PowerNodeSelector = ({ 
  selectedModel, 
  onSelectModel, 
  balance,
  className 
}: PowerNodeSelectorProps) => {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['economy', 'standard']);
  
  const groupedModels = useMemo(() => {
    return AI_MODELS.reduce((acc, model) => {
      if (!acc[model.category]) acc[model.category] = [];
      acc[model.category].push(model);
      return acc;
    }, {} as Record<string, AIModel[]>);
  }, []);

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const canAfford = (cost: number) => balance >= cost;

  const categories = ['economy', 'standard', 'premium', 'elite'] as const;

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border/20">
        <Server className="w-4 h-4 text-primary" />
        <span className="text-sm font-mono uppercase tracking-wider text-muted-foreground">
          Nodos de Poder
        </span>
        <span className="text-xs text-muted-foreground/50 ml-auto">
          {AI_MODELS.length} modelos
        </span>
      </div>

      {/* Models List */}
      <ScrollArea className="flex-1 px-2">
        <div className="py-2 space-y-2">
          {categories.map((category) => {
            const config = categoryConfig[category];
            const models = groupedModels[category] || [];
            const isExpanded = expandedCategories.includes(category);
            const Icon = config.icon;

            return (
              <div key={category} className="space-y-1">
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(category)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-lg",
                    "hover:bg-muted/30 transition-colors"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={cn("w-4 h-4", config.color)} />
                    <span className={cn("text-sm font-semibold", config.color)}>
                      {config.label}
                    </span>
                    <span className="text-xs text-muted-foreground/50 px-1.5 py-0.5 rounded bg-muted/30">
                      {models.length}
                    </span>
                  </div>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  </motion.div>
                </button>

                {/* Models */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden space-y-1 pl-2"
                    >
                      {models.map((model, index) => (
                        <motion.div
                          key={model.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.03 }}
                        >
                          <PowerNode
                            model={model}
                            isSelected={model.id === selectedModel}
                            canAfford={canAfford(model.cost)}
                            onClick={() => onSelectModel(model.id)}
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
