import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardBackground } from './DashboardBackground';
import { CustomBackground } from './CustomBackground';
import { DashboardHeader } from './DashboardHeader';
import { DashboardSidebar } from './DashboardSidebar';
import { AgentsSidebar } from './AgentsSidebar';
import { CommunicationArea } from './CommunicationArea';
import { IntegrationCenter } from './IntegrationCenter';
import { WallpaperSelector } from './WallpaperSelector';
import { FocusMissionMode } from './FocusMissionMode';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';

export const ProjectDashboard = () => {
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isIntegrationsOpen, setIsIntegrationsOpen] = useState(false);
  const [isWallpaperOpen, setIsWallpaperOpen] = useState(false);
  const { toast } = useToast();
  const { signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleOpenDocs = useCallback(() => {
    toast({ title: t('nav.docs'), description: t('toast.docs') });
  }, [toast, t]);

  const handleSave = useCallback(() => {
    toast({ title: t('nav.save'), description: t('toast.save') });
  }, [toast, t]);

  const handleSettings = useCallback(() => {
    setIsWallpaperOpen(true);
    toast({ title: t('nav.settings'), description: t('toast.settings') });
  }, [toast, t]);

  const handleHistory = useCallback(() => {
    toast({ title: t('nav.history'), description: t('toast.history') });
  }, [toast, t]);

  const handleExit = useCallback(async () => {
    toast({ title: t('nav.exit'), description: t('toast.exit') });
    await signOut();
    navigate('/landing');
  }, [toast, t, signOut, navigate]);

  const handleOpenIntegrations = useCallback(() => setIsIntegrationsOpen(true), []);

  return (
    <div className="min-h-screen w-full overflow-hidden relative">
      {/* Backgrounds */}
      <DashboardBackground />
      <CustomBackground />

      {/* Header */}
      <motion.div
        animate={{ 
          opacity: isFocusMode ? 0 : 1,
          y: isFocusMode ? -20 : 0,
          pointerEvents: isFocusMode ? 'none' : 'auto'
        }}
        transition={{ duration: 0.3 }}
      >
        <DashboardHeader
          onOpenDocs={handleOpenDocs}
          onSave={handleSave}
          onSettings={handleSettings}
          onHistory={handleHistory}
          onExit={handleExit}
          onOpenIntegrations={handleOpenIntegrations}
        />
      </motion.div>

      {/* Collapsible Sidebars */}
      <motion.div
        animate={{ 
          opacity: isFocusMode ? 0 : 1,
          pointerEvents: isFocusMode ? 'none' : 'auto'
        }}
      >
        <DashboardSidebar />
        <AgentsSidebar />
      </motion.div>

      {/* Main Communication Area */}
      <motion.main 
        className="relative z-10 pt-20 min-h-screen"
        animate={{
          filter: isFocusMode ? 'blur(8px)' : 'blur(0px)',
          opacity: isFocusMode ? 0.3 : 1,
        }}
        transition={{ duration: 0.4 }}
      >
        <CommunicationArea onEnterFocusMode={() => setIsFocusMode(true)} />
      </motion.main>

      {/* Focus Mode Overlay */}
      <FocusMissionMode 
        isActive={isFocusMode}
        onExit={() => setIsFocusMode(false)}
        onSettings={handleSettings}
      />

      {/* Modals */}
      <IntegrationCenter 
        isOpen={isIntegrationsOpen} 
        onClose={() => setIsIntegrationsOpen(false)} 
      />
      <WallpaperSelector 
        isOpen={isWallpaperOpen} 
        onClose={() => setIsWallpaperOpen(false)} 
      />
    </div>
  );
};
