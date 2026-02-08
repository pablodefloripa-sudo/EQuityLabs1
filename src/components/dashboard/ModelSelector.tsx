import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Sparkles, Zap, Crown, Diamond, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AI_MODELS, AIModel } from '@/hooks/useNeuralCredits';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ModelSelectorProps {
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
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
  },
  standard: { 
    label: 'Estándar', 
    icon: Sparkles, 
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
  },
  premium: { 
    label: 'Premium', 
    icon: Diamond, 
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
  },
  elite: { 
    label: 'Élite', 
    icon: Crown, 
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
  },
};

export const ModelSelector = ({ 
  selectedModel, 
  onSelectModel, 
  balance,
  className 
}: ModelSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('economy');
  
  const currentModel = AI_MODELS.find(m => m.id === selectedModel) || AI_MODELS[0];
  const currentConfig = categoryConfig[currentModel.category];

  const groupedModels = AI_MODELS.reduce((acc, model) => {
    if (!acc[model.category]) acc[model.category] = [];
    acc[model.category].push(model);
    return acc;
  }, {} as Record<string, AIModel[]>);

  const canAfford = (cost: number) => balance >= cost;

  return (
    <div className={cn("relative", className)}>
      {/* Selected model button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between gap-3 p-3 rounded-xl",
          "bg-zinc-900/60 backdrop-blur-sm border",
          currentConfig.border,
          "hover:bg-zinc-800/60 transition-all duration-200"
        )}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center",
            currentConfig.bg
          )}>
            <currentConfig.icon className={cn("w-4 h-4", currentConfig.color)} />
          </div>
          <div className="text-left">
            <p className="text-sm font-medium text-foreground">{currentModel.name}</p>
            <p className="text-xs text-muted-foreground">{currentModel.provider}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-sm font-mono font-bold",
            canAfford(currentModel.cost) ? "text-cyan-400" : "text-red-400"
          )}>
            {currentModel.cost} 💎
          </span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </motion.div>
        </div>
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "absolute z-50 left-0 right-0 mt-2",
              "bg-zinc-900/95 backdrop-blur-xl rounded-xl border border-zinc-800/50",
              "shadow-[0_10px_40px_rgba(0,0,0,0.5)]",
              "overflow-hidden"
            )}
          >
            <ScrollArea className="max-h-[400px]">
              <div className="p-2">
                {(['economy', 'standard', 'premium', 'elite'] as const).map((category) => {
                  const config = categoryConfig[category];
                  const models = groupedModels[category] || [];
                  const isExpanded = expandedCategory === category;

                  return (
                    <div key={category} className="mb-1 last:mb-0">
                      {/* Category header */}
                      <button
                        onClick={() => setExpandedCategory(isExpanded ? null : category)}
                        className={cn(
                          "w-full flex items-center justify-between p-2 rounded-lg",
                          "hover:bg-zinc-800/50 transition-colors"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <config.icon className={cn("w-4 h-4", config.color)} />
                          <span className={cn("text-sm font-medium", config.color)}>
                            {config.label}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ({models.length})
                          </span>
                        </div>
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="w-3 h-3 text-muted-foreground" />
                        </motion.div>
                      </button>

                      {/* Models list */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="pl-6 pr-2 pb-1 space-y-1">
                              {models.map((model) => {
                                const isSelected = model.id === selectedModel;
                                const affordable = canAfford(model.cost);

                                return (
                                  <motion.button
                                    key={model.id}
                                    onClick={() => {
                                      if (affordable) {
                                        onSelectModel(model.id);
                                        setIsOpen(false);
                                      }
                                    }}
                                    disabled={!affordable}
                                    className={cn(
                                      "w-full flex items-center justify-between p-2 rounded-lg text-left",
                                      "transition-all duration-150",
                                      isSelected 
                                        ? "bg-primary/20 border border-primary/30" 
                                        : affordable 
                                          ? "hover:bg-zinc-800/50 border border-transparent"
                                          : "opacity-40 cursor-not-allowed border border-transparent"
                                    )}
                                    whileHover={affordable ? { x: 4 } : {}}
                                  >
                                    <div className="flex items-center gap-2">
                                      {isSelected && (
                                        <Check className="w-3 h-3 text-primary" />
                                      )}
                                      <div>
                                        <p className={cn(
                                          "text-sm",
                                          isSelected ? "text-primary font-medium" : "text-foreground/90"
                                        )}>
                                          {model.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground/60">
                                          {model.description}
                                        </p>
                                      </div>
                                    </div>
                                    <span className={cn(
                                      "text-xs font-mono font-bold",
                                      affordable ? config.color : "text-red-400"
                                    )}>
                                      {model.cost} 💎
                                    </span>
                                  </motion.button>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click outside to close */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)} 
        />
      )}
    </div>
  );
};
