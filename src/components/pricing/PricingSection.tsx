import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Zap, Rocket, Building2, Crown, Sparkles } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { EnterpriseModal } from './EnterpriseModal';

interface PricingTier {
  id: string;
  nameKey: string;
  price: number | string;
  period: string;
  descKey: string;
  features: string[];
  diamonds: number;
  icon: React.ReactNode;
  popular?: boolean;
  enterprise?: boolean;
  stripeLink?: string;
}

const tiers: PricingTier[] = [
  {
    id: 'core',
    nameKey: 'pricing.core.name',
    price: 0,
    period: '/mes',
    descKey: 'pricing.core.desc',
    features: ['500 💎 diarios', '5 modelos básicos', 'Chat ilimitado', 'Historial 7 días'],
    diamonds: 500,
    icon: <Sparkles className="w-6 h-6" />,
    stripeLink: '#',
  },
  {
    id: 'drive',
    nameKey: 'pricing.drive.name',
    price: 10,
    period: '/mes',
    descKey: 'pricing.drive.desc',
    features: ['2,000 💎 diarios', '15 modelos', 'Integraciones básicas', 'Historial 30 días'],
    diamonds: 2000,
    icon: <Zap className="w-6 h-6" />,
    stripeLink: 'https://buy.stripe.com/placeholder_drive',
  },
  {
    id: 'engine',
    nameKey: 'pricing.engine.name',
    price: 25,
    period: '/mes',
    descKey: 'pricing.engine.desc',
    features: ['5,000 💎 diarios', '25 modelos', 'Todas las integraciones', 'Historial ilimitado', 'API Access'],
    diamonds: 5000,
    icon: <Rocket className="w-6 h-6" />,
    popular: true,
    stripeLink: 'https://buy.stripe.com/placeholder_engine',
  },
  {
    id: 'scale',
    nameKey: 'pricing.scale.name',
    price: 50,
    period: '/mes',
    descKey: 'pricing.scale.desc',
    features: ['15,000 💎 diarios', 'Todos los modelos', 'Prioridad en cola', 'Soporte dedicado', 'White-label'],
    diamonds: 15000,
    icon: <Crown className="w-6 h-6" />,
    stripeLink: 'https://buy.stripe.com/placeholder_scale',
  },
  {
    id: 'enterprise',
    nameKey: 'pricing.enterprise.name',
    price: 500,
    period: '/mes',
    descKey: 'pricing.enterprise.desc',
    features: ['💎 Ilimitados', 'Modelos personalizados', 'SLA garantizado', 'Onboarding dedicado', 'Módulos corporativos'],
    diamonds: -1,
    icon: <Building2 className="w-6 h-6" />,
    enterprise: true,
  },
];

export const PricingSection = () => {
  const { t } = useLanguage();
  const [isEnterpriseOpen, setIsEnterpriseOpen] = useState(false);

  const handleSelectPlan = (tier: PricingTier) => {
    if (tier.enterprise) {
      setIsEnterpriseOpen(true);
    } else if (tier.stripeLink && tier.stripeLink !== '#') {
      window.open(tier.stripeLink, '_blank');
    }
  };

  return (
    <section className="py-20 px-6" id="pricing">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">
            <span className="text-foreground">{t('pricing.title')}</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('pricing.subtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {tiers.map((tier, index) => (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`relative ${tier.popular ? 'lg:-mt-4 lg:mb-4' : ''}`}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary rounded-full text-xs font-semibold text-primary-foreground z-10">
                  {t('pricing.popular')}
                </div>
              )}
              
              <div
                className={`h-full glass-card p-6 flex flex-col transition-all duration-300 hover:scale-[1.02] ${
                  tier.popular
                    ? 'border-primary/50 shadow-lg shadow-primary/20'
                    : tier.enterprise
                    ? 'border-accent/50'
                    : 'border-border/30'
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      tier.enterprise
                        ? 'bg-accent/20 text-accent'
                        : 'bg-primary/20 text-primary'
                    }`}
                  >
                    {tier.icon}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-foreground">
                      {t(tier.nameKey)}
                    </h3>
                  </div>
                </div>

                <div className="mb-4">
                  <span className="text-4xl font-bold text-foreground">
                    {typeof tier.price === 'number' ? `$${tier.price}` : tier.price}
                  </span>
                  <span className="text-muted-foreground text-sm">{tier.period}</span>
                </div>

                <p className="text-sm text-muted-foreground mb-6">
                  {t(tier.descKey)}
                </p>

                <ul className="space-y-3 mb-6 flex-grow">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-foreground/80">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSelectPlan(tier)}
                  className={`w-full py-3 rounded-xl font-semibold transition-all ${
                    tier.popular
                      ? 'bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:shadow-lg hover:shadow-primary/25'
                      : tier.enterprise
                      ? 'bg-gradient-to-r from-accent to-purple-600 text-white hover:shadow-lg hover:shadow-accent/25'
                      : tier.price === 0
                      ? 'bg-muted text-foreground hover:bg-muted/80'
                      : 'border border-primary text-primary hover:bg-primary/10'
                  }`}
                >
                  {tier.price === 0 ? t('pricing.current') : tier.enterprise ? t('pricing.contact') : t('pricing.upgrade')}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <EnterpriseModal 
        isOpen={isEnterpriseOpen} 
        onClose={() => setIsEnterpriseOpen(false)} 
      />
    </section>
  );
};
