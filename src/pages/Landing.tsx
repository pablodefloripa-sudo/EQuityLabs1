import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, Zap, Shield } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { LanguageSelector } from '@/components/layout/LanguageSelector';
import { AgentGrid } from '@/components/agents/AgentGrid';
import { PricingSection } from '@/components/pricing/PricingSection';

const Landing = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden cursor-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNNCAyTDIwIDE0TDEyIDE0TDEyIDIyTDQgMloiIGZpbGw9IiMwMGYyZmYiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9zdmc+'),auto]">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      <div className="absolute inset-0 circuit-bg opacity-30" />
      
      {/* Animated glow orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl"
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-accent/10 blur-3xl"
        animate={{ 
          scale: [1.2, 1, 1.2],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity, delay: 4 }}
      />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="p-6 flex justify-between items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <span className="text-2xl font-display font-bold text-primary">EQuity</span>
            <span className="text-2xl font-display font-light text-foreground/80">Labs</span>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <LanguageSelector />
            <Button
              variant="ghost"
              onClick={() => navigate('/auth')}
              className="text-foreground/70 hover:text-foreground"
            >
              {t('nav.exit') === 'Salir' ? 'Iniciar Sesión' : 'Sign In'}
            </Button>
          </motion.div>
        </header>

        {/* Hero Section */}
        <main className="flex-1">
          <section className="flex items-center justify-center px-6 py-20">
            <div className="max-w-4xl text-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h1 className="text-5xl md:text-7xl font-display font-bold mb-6">
                  <span className="text-foreground">Tu Centro de</span>
                  <br />
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    Comando AI
                  </span>
                </h1>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
              >
                Un dashboard inteligente que integra tus agentes, automatizaciones y datos 
                en una experiencia unificada y personalizada.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Button
                  size="lg"
                  onClick={() => navigate('/auth')}
                  className="btn-neon-filled text-lg px-8 py-6"
                >
                  Comenzar Ahora
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </motion.div>

              {/* Features grid */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                <FeatureCard
                  icon={<Sparkles className="w-6 h-6" />}
                  title="AI Integrado"
                  description="Conversaciones naturales con modelos de última generación"
                />
                <FeatureCard
                  icon={<Zap className="w-6 h-6" />}
                  title="Automatizaciones"
                  description="Conecta tus servicios y automatiza flujos de trabajo"
                />
                <FeatureCard
                  icon={<Shield className="w-6 h-6" />}
                  title="Seguro y Privado"
                  description="Tus datos siempre protegidos con encriptación"
                />
              </motion.div>
            </div>
          </section>

          {/* Agent Grid Section */}
          <section className="py-20 px-6">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-12"
              >
                <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
                  <span className="text-foreground">Agentes </span>
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    Especializados
                  </span>
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  Cada agente está optimizado para tareas específicas con modelos de IA de última generación
                </p>
              </motion.div>
              
              <AgentGrid />
            </div>
          </section>

          {/* Pricing Section */}
          <PricingSection />
        </main>

        {/* Footer */}
        <footer className="p-6 text-center text-muted-foreground/50 text-sm">
          © 2024 EQuityLabs. Todos los derechos reservados.
        </footer>
      </div>
    </div>
  );
};

const FeatureCard = ({ 
  icon, 
  title, 
  description 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string; 
}) => (
  <div className="glass-card p-6 text-left">
    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-display font-semibold text-foreground mb-2">{title}</h3>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);

export default Landing;
