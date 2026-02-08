import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, PenTool, Calculator, Building2, Library, X, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface Agent {
  id: string;
  icon: React.ReactNode;
  nameKey: string;
  descKey: string;
  detailsKey: string;
  capabilities: string[];
  poweredBy: string;
}

const agents: Agent[] = [
  {
    id: 'browser',
    icon: <Globe className="w-8 h-8" />,
    nameKey: 'agent.browser.name',
    descKey: 'agent.browser.desc',
    detailsKey: 'agent.browser.details',
    capabilities: ['Real-time Search', 'News Aggregation', 'Data Extraction', 'Web Monitoring'],
    poweredBy: 'Groq / Mixtral',
  },
  {
    id: 'writer',
    icon: <PenTool className="w-8 h-8" />,
    nameKey: 'agent.writer.name',
    descKey: 'agent.writer.desc',
    detailsKey: 'agent.writer.details',
    capabilities: ['Professional Drafting', 'Business Translation', 'Content Creation', 'Email Composer'],
    poweredBy: 'GPT-4O Mini',
  },
  {
    id: 'logic',
    icon: <Calculator className="w-8 h-8" />,
    nameKey: 'agent.logic.name',
    descKey: 'agent.logic.desc',
    detailsKey: 'agent.logic.details',
    capabilities: ['Chain-of-Thought', 'Financial Calculations', 'Data Analysis', 'Problem Solving'],
    poweredBy: 'Deepseek-V2.5',
  },
  {
    id: 'architect',
    icon: <Building2 className="w-8 h-8" />,
    nameKey: 'agent.architect.name',
    descKey: 'agent.architect.desc',
    detailsKey: 'agent.architect.details',
    capabilities: ['Systems Architecture', 'UI to Code', 'Technical Design', 'API Integration'],
    poweredBy: 'Qwen 2.5 Coder',
  },
  {
    id: 'library',
    icon: <Library className="w-8 h-8" />,
    nameKey: 'agent.library.name',
    descKey: 'agent.library.desc',
    detailsKey: 'agent.library.details',
    capabilities: ['Massive Doc Processing', 'Knowledge Management', 'Research Assistant', 'PDF Analysis'],
    poweredBy: 'Gemini 1.5 Flash',
  },
];

export const AgentGrid = () => {
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const { t } = useLanguage();

  return (
    <div className="relative w-full h-full">
      {/* Main Grid */}
      <AnimatePresence mode="wait">
        {!selectedAgent ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6 max-w-6xl mx-auto"
          >
            {agents.map((agent, index) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedAgent(agent)}
                className="group cursor-pointer"
              >
                <div className="glass-card neon-border p-6 h-full transition-all duration-300 hover:scale-[1.02] hover:border-primary/60">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors">
                      {agent.icon}
                    </div>
                    <div>
                      <h3 className="text-xl font-display font-bold text-foreground">
                        {t(agent.nameKey)}
                      </h3>
                      <p className="text-xs text-primary/70 font-mono">
                        {agent.poweredBy}
                      </p>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {t(agent.descKey)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {agent.capabilities.slice(0, 2).map((cap) => (
                      <span
                        key={cap}
                        className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary/80 border border-primary/20"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          /* Expanded Agent View (Smartphone-like) */
          <motion.div
            key="detail"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xl"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="w-full max-w-md bg-card rounded-3xl border border-primary/30 shadow-2xl overflow-hidden"
              style={{ boxShadow: '0 0 60px hsl(var(--primary) / 0.2)' }}
            >
              {/* Header */}
              <div className="relative p-6 bg-gradient-to-b from-primary/20 to-transparent">
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="absolute top-4 left-4 w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                
                <div className="text-center pt-8">
                  <div className="w-20 h-20 mx-auto rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary mb-4">
                    {selectedAgent.icon}
                  </div>
                  <h2 className="text-2xl font-display font-bold text-foreground">
                    {t(selectedAgent.nameKey)}
                  </h2>
                  <p className="text-sm text-primary/70 font-mono mt-1">
                    {selectedAgent.poweredBy}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    {t('agent.description')}
                  </h4>
                  <p className="text-foreground/90 leading-relaxed">
                    {t(selectedAgent.detailsKey)}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    {t('agent.capabilities')}
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedAgent.capabilities.map((cap) => (
                      <div
                        key={cap}
                        className="px-3 py-2 rounded-lg bg-primary/10 border border-primary/20 text-sm text-primary/90 text-center"
                      >
                        {cap}
                      </div>
                    ))}
                  </div>
                </div>

                <button className="w-full py-4 rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold transition-all hover:shadow-lg hover:shadow-primary/25">
                  {t('agent.activate')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
