import { motion, AnimatePresence } from 'framer-motion';
import { Zap, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NeuralBatteryProps {
  balance: number;
  maxBalance: number;
  isDeducting?: boolean;
  className?: string;
}

export const NeuralBattery = ({ 
  balance, 
  maxBalance, 
  isDeducting = false,
  className 
}: NeuralBatteryProps) => {
  const percentage = Math.min(100, (balance / maxBalance) * 100);
  const isLow = percentage < 10;
  const isMedium = percentage >= 10 && percentage < 30;

  // Dynamic color based on charge level
  const getColor = () => {
    if (isLow) return 'from-red-500 to-red-600';
    if (isMedium) return 'from-amber-500 to-orange-500';
    return 'from-cyan-400 to-cyan-500';
  };

  const getGlowColor = () => {
    if (isLow) return 'shadow-[0_0_30px_rgba(239,68,68,0.6)]';
    if (isMedium) return 'shadow-[0_0_20px_rgba(245,158,11,0.4)]';
    return 'shadow-[0_0_30px_rgba(0,242,255,0.4)]';
  };

  const getBorderColor = () => {
    if (isLow) return 'border-red-500/50';
    if (isMedium) return 'border-amber-500/50';
    return 'border-cyan-500/30';
  };

  return (
    <div className={cn("relative", className)}>
      {/* Battery container */}
      <motion.div
        className={cn(
          "relative w-full h-12 rounded-xl border-2 overflow-hidden",
          "bg-zinc-900/80 backdrop-blur-sm",
          getBorderColor(),
          getGlowColor(),
          isLow && "animate-pulse"
        )}
      >
        {/* Battery fill */}
        <motion.div
          className={cn(
            "absolute inset-y-0 left-0 rounded-lg",
            "bg-gradient-to-r",
            getColor()
          )}
          initial={{ width: 0 }}
          animate={{ 
            width: `${percentage}%`,
            opacity: isLow ? [0.7, 1, 0.7] : 1,
          }}
          transition={{ 
            width: { duration: 0.5, ease: 'easeOut' },
            opacity: isLow ? { duration: 0.8, repeat: Infinity } : {},
          }}
        >
          {/* Animated energy lines */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              className="absolute inset-0 opacity-30"
              style={{
                background: 'repeating-linear-gradient(90deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px)',
              }}
              animate={{ x: [0, 20] }}
              transition={{ duration: 0.5, repeat: Infinity, ease: 'linear' }}
            />
          </div>
        </motion.div>

        {/* Battery segments */}
        <div className="absolute inset-0 flex">
          {[...Array(10)].map((_, i) => (
            <div 
              key={i} 
              className="flex-1 border-r border-zinc-800/50 last:border-r-0" 
            />
          ))}
        </div>

        {/* Balance display */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            className="flex items-center gap-2"
            animate={isDeducting ? { scale: [1, 0.95, 1] } : {}}
            transition={{ duration: 0.2 }}
          >
            {isLow ? (
              <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" />
            ) : (
              <Zap className={cn(
                "w-4 h-4",
                isLow ? "text-red-400" : isMedium ? "text-amber-400" : "text-cyan-400"
              )} />
            )}
            <span className={cn(
              "font-mono font-bold text-sm tracking-wider",
              isLow ? "text-red-400" : isMedium ? "text-amber-400" : "text-cyan-300"
            )}>
              {balance.toLocaleString()} 💎
            </span>
          </motion.div>
        </div>

        {/* Lightning effect when deducting */}
        <AnimatePresence>
          {isDeducting && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.5 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <motion.div
                className={cn(
                  "absolute inset-0",
                  "bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent"
                )}
                animate={{ 
                  x: ['-100%', '200%'],
                  opacity: [0, 1, 0],
                }}
                transition={{ duration: 0.4 }}
              />
              <motion.div
                className="text-4xl"
                animate={{ 
                  scale: [1, 1.5, 0.8],
                  opacity: [1, 1, 0],
                  rotate: [0, -10, 10],
                }}
                transition={{ duration: 0.4 }}
              >
                ⚡
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Battery cap */}
      <div className={cn(
        "absolute right-0 top-1/2 -translate-y-1/2 translate-x-1",
        "w-2 h-6 rounded-r-sm",
        isLow ? "bg-red-500/50" : isMedium ? "bg-amber-500/50" : "bg-cyan-500/30"
      )} />

      {/* Low energy warning */}
      <AnimatePresence>
        {isLow && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="absolute -bottom-6 left-0 right-0 text-center"
          >
            <span className="text-xs text-red-400 font-medium animate-pulse">
              ⚠️ Energía Crítica
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
