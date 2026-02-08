import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FolderOpen, Save, Settings, History, LogOut, Link2, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage, Language, getLanguageName } from '@/hooks/useLanguage';
import { useToast } from '@/hooks/use-toast';

interface DashboardHeaderProps {
  onOpenDocs: () => void;
  onSave: () => void;
  onSettings: () => void;
  onHistory: () => void;
  onExit: () => void;
  onOpenIntegrations?: () => void;
}

const languages: Language[] = ['EN', 'ES', 'PT', 'DE', 'IT', 'FR'];

export const DashboardHeader = ({
  onOpenDocs,
  onSave,
  onSettings,
  onHistory,
  onExit,
  onOpenIntegrations,
}: DashboardHeaderProps) => {
  const { language, setLanguage, t } = useLanguage();
  const { toast } = useToast();
  const [isLangOpen, setIsLangOpen] = useState(false);

  const headerButtons = [
    { id: 'docs', label: t('nav.docs'), icon: FolderOpen, action: onOpenDocs },
    { id: 'save', label: t('nav.save'), icon: Save, action: onSave },
    { id: 'settings', label: t('nav.settings'), icon: Settings, action: onSettings },
    { id: 'history', label: t('nav.history'), icon: History, action: onHistory },
    { id: 'exit', label: t('nav.exit'), icon: LogOut, action: onExit },
  ];

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setIsLangOpen(false);
    toast({ 
      title: `${t('toast.language')} ${getLanguageName(lang)}`,
    });
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 h-16"
    >
      <div className="absolute inset-0 bg-[hsl(222,47%,5%)/0.8] backdrop-blur-xl border-b border-primary/20" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      <div className="relative h-full flex items-center justify-between px-4">
        {/* Left buttons */}
        <div className="flex items-center gap-2">
          {headerButtons.map((button, index) => (
            <motion.div
              key={button.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Button
                variant="ghost"
                onClick={button.action}
                className="relative group flex items-center gap-2 px-3 py-2 h-9 rounded-lg
                           text-muted-foreground hover:text-primary
                           bg-transparent hover:bg-primary/10
                           border border-transparent hover:border-primary/30
                           transition-all duration-300"
              >
                <button.icon className="w-4 h-4" />
                <span className="font-display text-xs font-medium hidden lg:inline">
                  {button.label}
                </span>
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Right - Language selector and Integrations */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                variant="ghost"
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-2 px-3 py-2 h-9 rounded-lg
                           text-muted-foreground hover:text-primary
                           bg-transparent hover:bg-primary/10
                           border border-transparent hover:border-primary/30
                           transition-all duration-300"
              >
                <Globe className="w-4 h-4" />
                <span className="font-display text-xs font-medium">{language}</span>
              </Button>
            </motion.div>

            <AnimatePresence>
              {isLangOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 bg-card/95 backdrop-blur-xl rounded-lg border border-border/30 overflow-hidden min-w-[140px] shadow-xl"
                >
                  {languages.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => handleLanguageChange(lang)}
                      className={`w-full px-4 py-2 text-left text-sm font-display transition-colors
                        ${language === lang 
                          ? 'bg-primary/20 text-primary' 
                          : 'text-muted-foreground hover:bg-muted/30 hover:text-foreground'
                        }`}
                    >
                      <span className="font-medium">{lang}</span>
                      <span className="ml-2 text-xs opacity-70">{getLanguageName(lang)}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Integrations button */}
          {onOpenIntegrations && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Button
                variant="ghost"
                onClick={onOpenIntegrations}
                className="flex items-center gap-2 px-4 py-2 h-9 rounded-lg
                           text-primary/80 hover:text-primary
                           bg-primary/5 hover:bg-primary/10
                           border border-primary/20 hover:border-primary/40
                           transition-all duration-300"
              >
                <Link2 className="w-4 h-4" />
                <span className="font-display text-xs font-medium">
                  {t('nav.integrations')}
                </span>
              </Button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Click outside to close language dropdown */}
      {isLangOpen && (
        <div 
          className="fixed inset-0 z-[-1]" 
          onClick={() => setIsLangOpen(false)} 
        />
      )}
    </motion.header>
  );
};
