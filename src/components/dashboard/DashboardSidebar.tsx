import { Activity, Brain, Shield, Folder, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { CollapsibleSidebar } from './CollapsibleSidebar';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { RealtimeChart } from './RealtimeChart';

const MetricItem = ({
  title,
  value,
  unit,
  icon: Icon,
  trend,
  trendValue,
  color,
}: {
  title: string;
  value: number;
  unit?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend: 'up' | 'down' | 'stable';
  trendValue: string;
  color: string;
}) => {
  const trendColors = {
    up: 'text-success',
    down: 'text-destructive',
    stable: 'text-muted-foreground',
  };

  const trendIcons = {
    up: '↑',
    down: '↓',
    stable: '→',
  };

  return (
    <div className="p-3 rounded-xl bg-muted/30 border border-border/20 hover:border-primary/20 transition-colors">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 text-${color}`} />
        <span className="text-xs text-muted-foreground font-display">{title}</span>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-mono font-bold text-foreground">
          {value}{unit}
        </span>
        <span className={`text-xs ${trendColors[trend]}`}>
          {trendIcons[trend]} {trendValue}
        </span>
      </div>
    </div>
  );
};

export const DashboardSidebar = () => {
  const { metrics, latencyData, projectsData } = useDashboardMetrics();

  return (
    <CollapsibleSidebar
      side="left"
      title="Dashboard"
      icon={<Activity className="w-4 h-4" />}
    >
      <div className="space-y-4">
        {/* Metrics */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono uppercase text-muted-foreground/60 tracking-wider">
            Métricas en Tiempo Real
          </h4>
          
          <MetricItem
            title="Velocidad Operativa"
            value={metrics.operativeSpeed}
            unit="%"
            icon={Activity}
            trend="up"
            trendValue="+5.2%"
            color="primary"
          />
          
          <MetricItem
            title="Carga Cognitiva"
            value={metrics.cognitiveLoad}
            unit="%"
            icon={Brain}
            trend="stable"
            trendValue="0%"
            color="accent"
          />
          
          <MetricItem
            title="Sincronía SLA"
            value={metrics.slaSync}
            unit="%"
            icon={Shield}
            trend="up"
            trendValue="+0.1%"
            color="success"
          />
          
          <MetricItem
            title="Proyectos Activos"
            value={metrics.activeProjects}
            icon={Folder}
            trend="stable"
            trendValue="sin cambios"
            color="secondary"
          />
        </div>

        {/* Charts */}
        <div className="space-y-3 pt-2">
          <h4 className="text-xs font-mono uppercase text-muted-foreground/60 tracking-wider">
            Gráficos
          </h4>
          
          <div className="rounded-xl overflow-hidden border border-border/20">
            <RealtimeChart
              data={latencyData}
              type="area"
              title="Latencia (ms)"
              color="primary"
              height={120 as number}
            />
          </div>
          
          <div className="rounded-xl overflow-hidden border border-border/20">
            <RealtimeChart
              data={projectsData}
              type="bar"
              title="Proyectos"
              color="secondary"
              height={120 as number}
            />
          </div>
        </div>

        {/* Status */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2 pt-2"
        >
          <Zap className="w-3 h-3 text-success animate-pulse" />
          <span className="text-xs font-mono text-muted-foreground">
            Actualización: 2s
          </span>
        </motion.div>
      </div>
    </CollapsibleSidebar>
  );
};
