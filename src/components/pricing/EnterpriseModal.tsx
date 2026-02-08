import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Building2, Users, Check, Send, Sparkles, MapPin } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface EnterpriseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const modules = [
  { id: 'marketing', name: 'Marketing', icon: '📢' },
  { id: 'sales', name: 'Ventas', icon: '💰' },
  { id: 'hr', name: 'Recursos Humanos', icon: '👥' },
  { id: 'finance', name: 'Finanzas', icon: '📊' },
  { id: 'operations', name: 'Operaciones', icon: '⚙️' },
  { id: 'legal', name: 'Legal', icon: '⚖️' },
  { id: 'it', name: 'IT', icon: '💻' },
  { id: 'customer_service', name: 'Atención al Cliente', icon: '🎧' },
  { id: 'procurement', name: 'Compras', icon: '🛒' },
  { id: 'logistics', name: 'Logística', icon: '🚚' },
  { id: 'r_and_d', name: 'I+D', icon: '🔬' },
  { id: 'quality', name: 'Calidad', icon: '✅' },
  { id: 'compliance', name: 'Compliance', icon: '📋' },
  { id: 'analytics', name: 'Analytics', icon: '📈' },
];

const countries = [
  { 
    code: 'ES', 
    flag: '🇪🇸', 
    name: 'España',
    features: ['Facturación electrónica AEAT', 'Integración con SII', 'Soporte GDPR', 'Idioma español']
  },
  { 
    code: 'US', 
    flag: '🇺🇸', 
    name: 'Estados Unidos',
    features: ['Compliance SOC2', 'Integración Stripe/Plaid', 'Multi-state taxes', 'English support']
  },
  { 
    code: 'BR', 
    flag: '🇧🇷', 
    name: 'Brasil',
    features: ['Nota Fiscal eletrônica', 'Integração PIX', 'LGPD compliance', 'Suporte em português']
  },
  { 
    code: 'MX', 
    flag: '🇲🇽', 
    name: 'México',
    features: ['CFDI 4.0', 'Integración SAT', 'Facturación electrónica', 'Soporte en español']
  },
  { 
    code: 'AR', 
    flag: '🇦🇷', 
    name: 'Argentina',
    features: ['Factura electrónica AFIP', 'Integración MercadoPago', 'Multi-moneda', 'Soporte local']
  },
  { 
    code: 'CO', 
    flag: '🇨🇴', 
    name: 'Colombia',
    features: ['Facturación DIAN', 'Integración PSE', 'Nómina electrónica', 'Soporte 24/7']
  },
  { 
    code: 'DE', 
    flag: '🇩🇪', 
    name: 'Alemania',
    features: ['DATEV Integration', 'GDPR compliant', 'German tax system', 'Deutsche Unterstützung']
  },
  { 
    code: 'FR', 
    flag: '🇫🇷', 
    name: 'Francia',
    features: ['Factur-X', 'RGPD conforme', 'TVA automatique', 'Support français']
  },
  { 
    code: 'IT', 
    flag: '🇮🇹', 
    name: 'Italia',
    features: ['Fattura elettronica SDI', 'Integrazione PagoPA', 'GDPR conforme', 'Supporto italiano']
  },
  { 
    code: 'UK', 
    flag: '🇬🇧', 
    name: 'Reino Unido',
    features: ['MTD compatible', 'FCA compliance', 'Open Banking', 'UK English support']
  },
];

export const EnterpriseModal = ({ isOpen, onClose }: EnterpriseModalProps) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    contactEmail: '',
    phone: '',
    country: '',
    selectedModules: [] as string[],
    additionalUsers: 0,
    notes: '',
  });

  const basePrice = 500;
  const pricePerUser = 50;
  const totalPrice = basePrice + (formData.additionalUsers * pricePerUser);

  const toggleModule = (moduleId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedModules: prev.selectedModules.includes(moduleId)
        ? prev.selectedModules.filter(id => id !== moduleId)
        : [...prev.selectedModules, moduleId]
    }));
  };

  const handleSubmit = async () => {
    if (!formData.companyName || !formData.contactEmail || formData.selectedModules.length === 0) {
      toast({
        title: 'Error',
        description: t('enterprise.validation_error'),
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { error } = await supabase.from('leads_enterprise').insert({
        company_name: formData.companyName,
        contact_name: formData.contactName,
        contact_email: formData.contactEmail,
        phone: formData.phone,
        selected_modules: formData.selectedModules,
        additional_users: formData.additionalUsers,
        monthly_cost: totalPrice,
        notes: formData.notes,
      });

      if (error) throw error;

      setIsSuccess(true);
      setStep(3);
    } catch (error) {
      console.error('Error submitting enterprise lead:', error);
      toast({
        title: 'Error',
        description: t('enterprise.submit_error'),
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setIsSuccess(false);
    setFormData({
      companyName: '',
      contactName: '',
      contactEmail: '',
      phone: '',
      country: '',
      selectedModules: [],
      additionalUsers: 0,
      notes: '',
    });
    onClose();
  };

  const selectedCountry = countries.find(c => c.code === formData.country);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xl"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-card rounded-2xl border border-accent/30 shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-border/30 bg-card/95 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h2 className="text-2xl font-display font-bold text-foreground">
                    {t('enterprise.title')}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t('enterprise.subtitle')}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        {t('enterprise.company_name')} *
                      </label>
                      <input
                        type="text"
                        value={formData.companyName}
                        onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                        placeholder="Nombre de la empresa"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        {t('enterprise.contact_name')}
                      </label>
                      <input
                        type="text"
                        value={formData.contactName}
                        onChange={(e) => setFormData(prev => ({ ...prev, contactName: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                        placeholder="Tu nombre"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        {t('enterprise.email')} *
                      </label>
                      <input
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                        placeholder="email@empresa.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        {t('enterprise.phone')}
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                        placeholder="+1 234 567 890"
                      />
                    </div>
                  </div>

                  {/* Country Selector */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-accent" />
                      País / Región
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                      {countries.map((country) => (
                        <button
                          key={country.code}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, country: country.code }))}
                          className={`p-3 rounded-xl border transition-all text-center ${
                            formData.country === country.code
                              ? 'bg-accent/20 border-accent text-foreground shadow-lg shadow-accent/10'
                              : 'bg-muted/30 border-border/30 text-muted-foreground hover:border-accent/50 hover:bg-muted/50'
                          }`}
                        >
                          <span className="text-2xl block mb-1">{country.flag}</span>
                          <span className="text-xs font-medium">{country.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Country Features */}
                  <AnimatePresence mode="wait">
                    {selectedCountry && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 rounded-xl bg-accent/10 border border-accent/30">
                          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                            <span className="text-lg">{selectedCountry.flag}</span>
                            Características para {selectedCountry.name}
                          </h4>
                          <ul className="grid grid-cols-2 gap-2">
                            {selectedCountry.features.map((feature, idx) => (
                              <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Check className="w-4 h-4 text-accent flex-shrink-0" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    onClick={() => setStep(2)}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-accent to-[hsl(280,100%,50%)] text-accent-foreground font-semibold transition-all hover:shadow-lg hover:shadow-accent/25"
                  >
                    {t('enterprise.next')}
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">
                      {t('enterprise.select_modules')}
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                      {modules.map((module) => (
                        <button
                          key={module.id}
                          onClick={() => toggleModule(module.id)}
                          className={`p-4 rounded-xl border transition-all text-center ${
                            formData.selectedModules.includes(module.id)
                              ? 'bg-accent/20 border-accent text-foreground'
                              : 'bg-muted/30 border-border/30 text-muted-foreground hover:border-accent/50'
                          }`}
                        >
                          <span className="text-2xl block mb-2">{module.icon}</span>
                          <span className="text-xs font-medium">{module.name}</span>
                          {formData.selectedModules.includes(module.id) && (
                            <Check className="w-4 h-4 text-accent mx-auto mt-2" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      {t('enterprise.additional_users')}
                    </h3>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setFormData(prev => ({ ...prev, additionalUsers: Math.max(0, prev.additionalUsers - 1) }))}
                        className="w-12 h-12 rounded-xl bg-muted/50 border border-border/30 text-foreground hover:bg-muted transition-colors text-xl font-bold"
                      >
                        -
                      </button>
                      <span className="text-3xl font-bold text-foreground w-20 text-center">
                        {formData.additionalUsers}
                      </span>
                      <button
                        onClick={() => setFormData(prev => ({ ...prev, additionalUsers: prev.additionalUsers + 1 }))}
                        className="w-12 h-12 rounded-xl bg-muted/50 border border-border/30 text-foreground hover:bg-muted transition-colors text-xl font-bold"
                      >
                        +
                      </button>
                      <span className="text-sm text-muted-foreground">
                        (${pricePerUser}/usuario/mes)
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      {t('enterprise.notes')}
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent resize-none"
                      placeholder="Requisitos especiales, integraciones, etc."
                    />
                  </div>

                  {/* Summary */}
                  <div className="p-6 rounded-xl bg-accent/10 border border-accent/30">
                    <h4 className="text-lg font-semibold text-foreground mb-4">
                      {t('enterprise.summary')}
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('enterprise.base_plan')}</span>
                        <span className="text-foreground">${basePrice}/mes</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('enterprise.modules_selected')}</span>
                        <span className="text-foreground">{formData.selectedModules.length} módulos</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t('enterprise.users')}</span>
                        <span className="text-foreground">
                          {formData.additionalUsers > 0 
                            ? `${formData.additionalUsers} × $${pricePerUser} = $${formData.additionalUsers * pricePerUser}/mes`
                            : 'Incluido'
                          }
                        </span>
                      </div>
                      <div className="border-t border-accent/30 pt-2 mt-2 flex justify-between font-bold">
                        <span className="text-foreground">{t('enterprise.total')}</span>
                        <span className="text-accent text-xl">${totalPrice}/mes</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 py-4 rounded-xl border border-border text-foreground font-semibold transition-all hover:bg-muted"
                    >
                      {t('enterprise.back')}
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting || formData.selectedModules.length === 0}
                      className="flex-1 py-4 rounded-xl bg-gradient-to-r from-accent to-[hsl(280,100%,50%)] text-accent-foreground font-semibold transition-all hover:shadow-lg hover:shadow-accent/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <span className="animate-spin">⏳</span>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          {t('enterprise.submit')}
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && isSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <div className="w-24 h-24 mx-auto rounded-full bg-accent/20 flex items-center justify-center mb-6">
                    <Sparkles className="w-12 h-12 text-accent" />
                  </div>
                  <h3 className="text-3xl font-display font-bold text-foreground mb-4">
                    {t('enterprise.success_title')}
                  </h3>
                  <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
                    {t('enterprise.success_message')}
                  </p>
                  <button
                    onClick={handleClose}
                    className="px-8 py-4 rounded-xl bg-gradient-to-r from-accent to-[hsl(280,100%,50%)] text-accent-foreground font-semibold transition-all hover:shadow-lg hover:shadow-accent/25"
                  >
                    {t('enterprise.close')}
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
