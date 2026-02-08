import { useState, useCallback } from 'react';
import { Cpu, Zap, Battery } from 'lucide-react';
import { CollapsibleSidebar } from './CollapsibleSidebar';
import { PowerNodeSelector } from './PowerNodeSelector';
import { NeuralBattery } from './NeuralBattery';
import { useNeuralCredits, PLANS, AI_MODELS } from '@/hooks/useNeuralCredits';
import { cn } from '@/lib/utils';

interface AgentsSidebarProps {
  selectedModel?: string;
  onSelectModel?: (modelId: string) => void;
}

export const AgentsSidebar = ({ 
  selectedModel: externalSelectedModel, 
  onSelectModel: externalOnSelectModel 
}: AgentsSidebarProps) => {
  const [internalSelectedModel, setInternalSelectedModel] = useState('meta-llama/llama-3.2-3b-instruct:free');
  
  const { balance, planType, isDeducting, isLoading } = useNeuralCredits();
  const maxBalance = PLANS[planType].maxCredits;

  const selectedModel = externalSelectedModel ?? internalSelectedModel;
  const handleSelectModel = useCallback((modelId: string) => {
    if (externalOnSelectModel) {
      externalOnSelectModel(modelId);
    } else {
      setInternalSelectedModel(modelId);
    }
  }, [externalOnSelectModel]);

  const currentModel = AI_MODELS.find(m => m.id === selectedModel);

  return (
    <CollapsibleSidebar
      side="right"
      title="Centro Neural"
      icon={<Cpu className="w-4 h-4" />}
    >
      <div className="flex flex-col h-full">
        {/* Energy Section - Top Priority */}
        <div className="p-4 border-b border-border/20 space-y-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground/60">
            <Battery className="w-3 h-3 text-cyan-400" />
            <span className="font-mono uppercase tracking-wider">Energía Neural</span>
          </div>
          
          {!isLoading && (
            <>
              <NeuralBattery 
                balance={balance} 
                maxBalance={maxBalance}
                isDeducting={isDeducting}
              />
              
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground/50">
                  Plan: <span className="text-primary font-medium">{planType}</span>
                </span>
                <span className="text-muted-foreground/50">
                  {PLANS[planType].dailyCredits} 💎/día
                </span>
              </div>

              {/* Current Model Quick View */}
              {currentModel && (
                <div className={cn(
                  "flex items-center gap-2 p-2 rounded-lg",
                  "bg-primary/10 border border-primary/20"
                )}>
                  <Zap className="w-3 h-3 text-primary" />
                  <span className="text-xs text-foreground/80 flex-1 truncate">
                    {currentModel.name}
                  </span>
                  <span className="text-xs font-mono font-bold text-cyan-400">
                    {currentModel.cost} 💎
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Power Nodes - Full Model List */}
        <div className="flex-1 min-h-0">
          <PowerNodeSelector
            selectedModel={selectedModel}
            onSelectModel={handleSelectModel}
            balance={balance}
          />
        </div>
      </div>
    </CollapsibleSidebar>
  );
};
