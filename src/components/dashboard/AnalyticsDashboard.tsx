import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Users,
  DollarSign,
  Eye,
  Heart,
  Share2,
  Download,
  Filter,
  ArrowUpRight,
  ShieldCheck,
  Smartphone,
  Monitor,
  RefreshCw,
  Sparkles,
  Layers,
  FileCheck,
  Lock,
  Unlock,
  CheckCircle2,
} from 'lucide-react';
import {
  TimeRange,
  PlatformFilter,
  ContentPerformanceItem,
} from '../../types';
import {
  engagementData7d,
  engagementData30d,
  engagementData90d,
  subscriptionData7d,
  subscriptionData30d,
  contentPerformanceList,
  categoryPerformanceData,
  deviceDistributions,
} from '../../data/mockData';

interface AnalyticsDashboardProps {
  onOpenStudio?: () => void;
  onUpgradePlan?: () => void;
  userTier?: 'free' | 'pro' | 'vip';
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  onOpenStudio,
  onUpgradePlan,
  userTier = 'pro',
}) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [platform, setPlatform] = useState<PlatformFilter>('all');
  const [metricTab, setMetricTab] = useState<'all' | 'views' | 'interactions' | 'revenue'>('all');
  const [contentCategoryFilter, setContentCategoryFilter] = useState<string>('all');
  const [contentTierFilter, setContentTierFilter] = useState<'all' | 'free' | 'pro' | 'vip'>('all');
  const [selectedAsset, setSelectedAsset] = useState<ContentPerformanceItem | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Timeframe-driven data
  const engagementData = useMemo(() => {
    switch (timeRange) {
      case '7d':
        return engagementData7d;
      case '90d':
      case '1y':
        return engagementData90d;
      case '30d':
      default:
        return engagementData30d;
    }
  }, [timeRange]);

  const subscriptionData = useMemo(() => {
    switch (timeRange) {
      case '7d':
        return subscriptionData7d;
      case '90d':
      case '1y':
      case '30d':
      default:
        return subscriptionData30d;
    }
  }, [timeRange]);

  // Aggregate totals
  const totalViews = useMemo(
    () => engagementData.reduce((acc, curr) => acc + curr.views, 0),
    [engagementData]
  );
  const totalUpvotes = useMemo(
    () => engagementData.reduce((acc, curr) => acc + curr.upvotes, 0),
    [engagementData]
  );
  const totalTips = useMemo(
    () => engagementData.reduce((acc, curr) => acc + curr.tipsAmount, 0),
    [engagementData]
  );
  const currentMRR = subscriptionData[subscriptionData.length - 1]?.mrr || 33870;
  const currentProSubs = subscriptionData[subscriptionData.length - 1]?.proSubscribers || 2340;
  const currentVipSubs = subscriptionData[subscriptionData.length - 1]?.vipSubscribers || 420;
  const totalPaidSubs = currentProSubs + currentVipSubs;
  const avgEngagementRate = (
    engagementData.reduce((acc, curr) => acc + curr.engagementRate, 0) /
    engagementData.length
  ).toFixed(1);

  // Filtered Content Performance List
  const filteredContent = useMemo(() => {
    return contentPerformanceList.filter((item) => {
      const matchCat =
        contentCategoryFilter === 'all' ||
        (contentCategoryFilter === 'template' && item.type === 'template') ||
        (contentCategoryFilter === 'scanned_doc' && item.type === 'scanned_doc') ||
        (contentCategoryFilter === 'exclusive_media' && item.type === 'exclusive_media') ||
        (contentCategoryFilter === 'ai_preset' && item.type === 'ai_preset');
      const matchTier = contentTierFilter === 'all' || item.tier === contentTierFilter;
      return matchCat && matchTier;
    });
  }, [contentCategoryFilter, contentTierFilter]);

  // Handle Export analytics report
  const handleExportReport = () => {
    setIsExporting(true);
    setExportNotice('Compiling high-resolution report & CSV audit trail...');
    setTimeout(() => {
      setIsExporting(false);
      setExportNotice('Report downloaded successfully! Synced with E2E Encrypted Vault.');
      setTimeout(() => setExportNotice(null), 4000);
    }, 1200);
  };

  // Custom tooltips with high readability and domain polish
  const CustomEngagementTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-neutral-900 border border-neutral-700/80 rounded-lg p-3 shadow-xl backdrop-blur-md text-xs">
          <p className="font-semibold text-neutral-200 mb-1.5">{label}</p>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={`item-${index}`} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-neutral-400">
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}:
                </span>
                <span className="font-mono font-medium text-neutral-100">
                  {typeof entry.value === 'number'
                    ? entry.value >= 1000
                      ? entry.value.toLocaleString()
                      : entry.value
                    : entry.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomSubTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-neutral-900 border border-neutral-700/80 rounded-lg p-3 shadow-xl backdrop-blur-md text-xs">
          <p className="font-semibold text-neutral-200 mb-1.5">{label}</p>
          <div className="space-y-1">
            {payload.map((entry: any, index: number) => (
              <div key={`sub-${index}`} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-neutral-400">
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}:
                </span>
                <span className="font-mono font-medium text-neutral-100">
                  {entry.dataKey === 'mrr'
                    ? `$${entry.value.toLocaleString()}`
                    : entry.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 pb-12">
      {/* Top Header & Context Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
            <span>Home-Gameta AI</span>
            <span aria-hidden="true">·</span>
            <span>Creator Intelligence</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              E2E Encrypted Telemetry
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-100">
            Professional Performance & Revenue Dashboard
          </h1>
          <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
            Live analytics across Canva-style design templates, optical document scans, paywalled exclusive media, and subscription revenue streams.
          </p>
        </div>

        {/* Global Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Timeframe Selector */}
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-1">
            {(['7d', '30d', '90d', '1y'] as TimeRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  timeRange === range
                    ? 'bg-neutral-800 text-neutral-100 shadow-sm border border-neutral-700/60'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {range.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Platform Segmented Filter */}
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-1">
            <button
              onClick={() => setPlatform('all')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-all ${
                platform === 'all'
                  ? 'bg-neutral-800 text-neutral-100 border border-neutral-700/60'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              All Devices
            </button>
            <button
              onClick={() => setPlatform('web')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${
                platform === 'web'
                  ? 'bg-neutral-800 text-neutral-100 border border-neutral-700/60'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Monitor className="w-3 h-3" />
              Web
            </button>
            <button
              onClick={() => setPlatform('ios')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${
                platform === 'ios'
                  ? 'bg-neutral-800 text-neutral-100 border border-neutral-700/60'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Smartphone className="w-3 h-3" />
              iOS / Android
            </button>
          </div>

          {/* Export Report Button */}
          <button
            onClick={handleExportReport}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 text-neutral-200 text-xs font-medium rounded-lg transition-all active:scale-98 disabled:opacity-50"
          >
            {isExporting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 text-neutral-400" />
            )}
            <span>Export Analytics</span>
          </button>
        </div>
      </div>

      {/* Export notification toast */}
      {exportNotice && (
        <div className="bg-emerald-950/60 border border-emerald-700/40 text-emerald-300 px-4 py-2.5 rounded-lg text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{exportNotice}</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-400/80">SHA-256 Verified</span>
        </div>
      )}

      {/* DEMO Aviso Banner */}
      <div className="bg-amber-950/40 border border-amber-800/60 text-amber-300 px-4 py-3 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2 font-medium">
          <span className="px-2 py-0.5 bg-amber-500 text-neutral-950 font-bold rounded text-[10px] uppercase font-mono tracking-wider">DEMO</span>
          <span>Aviso: Todas las cifras, ingresos y estadísticas son de demostración (DEMO) hasta que haya suscriptores reales.</span>
        </div>
        <span className="font-mono text-[11px] text-amber-400/80">✈️ Aeropuerto de bots · Sistema Musa AI</span>
      </div>

      {/* Superagentes del Aeropuerto de bots & Network Messenger Bots Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Superagents Daily Performance Panel */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-800/60 px-2 py-0.5 rounded uppercase">
                DEMO · Superagentes
              </span>
              <h3 className="text-sm font-semibold text-neutral-100 mt-1">
                ✈️ Desempeño diario de Superagentes (Aeropuerto de bots)
              </h3>
            </div>
            <span className="text-xs text-neutral-400 font-mono">Actividad por suscripción</span>
          </div>
          <p className="text-xs text-neutral-400">
            Rendimiento diario y tareas ejecutadas por los superagentes seleccionados en las membresías (cifras puramente DEMO).
          </p>

          <div className="space-y-3">
            {[
              { name: 'Mus meta §✦', role: 'Home AI Bot Principal', tasks: '1,420 [DEMO]', interactions: '4,890 [DEMO]', uptime: '99.9% [DEMO]' },
              { name: 'Siri Classic (Zephyr)', role: 'iOS Mobile Agent', tasks: '980 [DEMO]', interactions: '3,120 [DEMO]', uptime: '99.8% [DEMO]' },
              { name: 'Gadrael AI', role: 'Avatar & Meta Manager', tasks: '1,150 [DEMO]', interactions: '3,950 [DEMO]', uptime: '100% [DEMO]' },
              { name: 'Tauros Sentinel', role: '128-bit OS Security Bot', tasks: '840 [DEMO]', interactions: '2,460 [DEMO]', uptime: '99.7% [DEMO]' },
            ].map((agent) => (
              <div key={agent.name} className="p-3 bg-neutral-950 border border-neutral-850 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-neutral-200 flex items-center gap-1.5">
                    <span>{agent.name}</span>
                    <span className="text-[10px] font-mono bg-amber-500/20 text-amber-400 px-1.5 py-0.2 rounded">DEMO</span>
                  </div>
                  <div className="text-[11px] text-neutral-400">{agent.role}</div>
                </div>
                <div className="text-right font-mono text-[11px] text-neutral-300">
                  <div>Tareas: {agent.tasks}</div>
                  <div className="text-neutral-500">Interacciones: {agent.interactions}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Network Messenger Bots & nombre@SIMusa.ai Panel */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 px-2 py-0.5 rounded uppercase">
                Sistema Musa AI
              </span>
              <h3 className="text-sm font-semibold text-neutral-100 mt-1">
                Bots Mensajeros por Red & Formato nombre@SIMusa.ai
              </h3>
            </div>
            <span className="text-xs text-neutral-400 font-mono">Multicanal</span>
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed">
            Cada suscriptor personaliza su identidad colocando su nombre antes de la @, siguiendo exactamente el formato <strong className="text-neutral-200 font-mono">nombre@SIMusa.ai</strong> (Sistema Musa AI).
          </p>

          <div className="space-y-2.5">
            {[
              { id: 'tg', label: 'Telegram Messenger Bot', address: 'msn/tele-bot@telegram.ai' },
              { id: 'wa', label: 'WhatsApp Business Bot', address: 'msn/tele-bot@whatsapp.ai' },
              { id: 'fb', label: 'Facebook Messenger Bot', address: 'msn/tele-bot@facebook.ai' },
              { id: 'ig', label: 'Instagram Direct Bot', address: 'msn/tele-bot@instagram.ai' },
            ].map((bot) => (
              <div key={bot.id} className="p-2.5 bg-neutral-950 border border-neutral-850 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium text-neutral-200">{bot.label}</div>
                  <div className="text-[11px] font-mono text-cyan-400 select-all">{bot.address}</div>
                </div>
                <span className="text-[10px] font-mono bg-neutral-900 text-neutral-400 border border-neutral-800 px-2 py-1 rounded">
                  [DEMO]
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Key Metric Highlights (Zero-Pill, Typographic math & clear visual hierarchy) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Monthly Recurring Revenue */}
        <div className="bg-neutral-900/90 border border-neutral-800/80 rounded-xl p-5 hover:border-neutral-700 transition-colors">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
            <span className="font-medium flex items-center gap-1.5">
              <span>Monthly Recurring Revenue</span>
              <span className="text-[9px] font-mono bg-amber-500/20 text-amber-400 px-1 py-0.2 rounded">DEMO</span>
            </span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-neutral-100 flex items-center gap-2">
            <span>${currentMRR.toLocaleString()}</span>
            <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/60">DEMO</span>
          </div>
          <div className="flex items-center gap-2 text-xs mt-3 text-neutral-400">
            <span className="text-emerald-400 font-medium flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +24.6% [DEMO]
            </span>
            <span aria-hidden="true">·</span>
            <span>Estadística simulada</span>
          </div>
        </div>

        {/* Metric 2: Total Active Subscribers */}
        <div className="bg-neutral-900/90 border border-neutral-800/80 rounded-xl p-5 hover:border-neutral-700 transition-colors">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
            <span className="font-medium flex items-center gap-1.5">
              <span>Active Paid Subscribers</span>
              <span className="text-[9px] font-mono bg-amber-500/20 text-amber-400 px-1 py-0.2 rounded">DEMO</span>
            </span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-neutral-100 flex items-center gap-2">
            <span>{totalPaidSubs.toLocaleString()}</span>
            <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/60">DEMO</span>
          </div>
          <div className="flex items-center gap-2 text-xs mt-3 text-neutral-400">
            <span className="text-cyan-400 font-medium">
              {currentProSubs.toLocaleString()} Pro [DEMO]
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-medium">
              {currentVipSubs.toLocaleString()} VIP [DEMO]
            </span>
          </div>
        </div>

        {/* Metric 3: Total Impressions & Views */}
        <div className="bg-neutral-900/90 border border-neutral-800/80 rounded-xl p-5 hover:border-neutral-700 transition-colors">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
            <span className="font-medium flex items-center gap-1.5">
              <span>Total Media & Template Views</span>
              <span className="text-[9px] font-mono bg-amber-500/20 text-amber-400 px-1 py-0.2 rounded">DEMO</span>
            </span>
            <Eye className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-neutral-100 flex items-center gap-2">
            <span>{totalViews.toLocaleString()}</span>
            <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/60">DEMO</span>
          </div>
          <div className="flex items-center gap-2 text-xs mt-3 text-neutral-400">
            <span className="text-emerald-400 font-medium flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +19.2% [DEMO]
            </span>
            <span aria-hidden="true">·</span>
            <span>{avgEngagementRate}% [DEMO]</span>
          </div>
        </div>

        {/* Metric 4: Creator Tips & One-off Unlocks */}
        <div className="bg-neutral-900/90 border border-neutral-800/80 rounded-xl p-5 hover:border-neutral-700 transition-colors">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-2">
            <span className="font-medium flex items-center gap-1.5">
              <span>Community Tips & PPV</span>
              <span className="text-[9px] font-mono bg-amber-500/20 text-amber-400 px-1 py-0.2 rounded">DEMO</span>
            </span>
            <Heart className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-neutral-100 flex items-center gap-2">
            <span>${totalTips.toLocaleString()}</span>
            <span className="text-[10px] font-mono text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/60">DEMO</span>
          </div>
          <div className="flex items-center gap-2 text-xs mt-3 text-neutral-400">
            <span className="text-rose-400 font-medium">{totalUpvotes.toLocaleString()} [DEMO]</span>
            <span aria-hidden="true">·</span>
            <span className="text-neutral-400">Feed tips (DEMO)</span>
          </div>
        </div>
      </div>

      {/* SECTION 1: ENGAGEMENT METRICS CHART (AREA / COMPOSED RECHARTS) */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <span>Section 1</span>
              <span aria-hidden="true">·</span>
              <span className="text-indigo-400">Audience Pulse</span>
            </div>
            <h2 className="text-lg font-semibold text-neutral-100 flex items-center gap-2">
              <span>Engagement Metrics & Traffic Trajectory</span>
              <span className="text-[10px] font-mono bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded">DEMO</span>
            </h2>
          </div>

          {/* Metric Sub-Tabs */}
          <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-lg p-1">
            <button
              onClick={() => setMetricTab('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                metricTab === 'all'
                  ? 'bg-neutral-800 text-neutral-100'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setMetricTab('views')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                metricTab === 'views'
                  ? 'bg-neutral-800 text-neutral-100'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Views vs Unique
            </button>
            <button
              onClick={() => setMetricTab('interactions')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                metricTab === 'interactions'
                  ? 'bg-neutral-800 text-neutral-100'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Upvotes & Comments
            </button>
            <button
              onClick={() => setMetricTab('revenue')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                metricTab === 'revenue'
                  ? 'bg-neutral-800 text-neutral-100'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Tips Volume ($)
            </button>
          </div>
        </div>

        {/* Recharts Area / Composed Chart */}
        <div className="h-72 sm:h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={engagementData}
              margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
            >
              <defs>
                <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="uniqueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="upvotesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="tipsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#737373"
                tick={{ fill: '#a3a3a3', fontSize: 11 }}
                tickLine={{ stroke: '#404040' }}
              />
              <YAxis
                stroke="#737373"
                tick={{ fill: '#a3a3a3', fontSize: 11 }}
                tickLine={{ stroke: '#404040' }}
                tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val)}
              />
              <Tooltip content={<CustomEngagementTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: '12px', fontSize: '11px' }}
              />

              {(metricTab === 'all' || metricTab === 'views') && (
                <Area
                  type="monotone"
                  dataKey="views"
                  name="Total Views"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#viewsGrad)"
                />
              )}

              {(metricTab === 'all' || metricTab === 'views') && (
                <Area
                  type="monotone"
                  dataKey="uniqueVisitors"
                  name="Unique Visitors"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#uniqueGrad)"
                />
              )}

              {(metricTab === 'all' || metricTab === 'interactions') && (
                <Area
                  type="monotone"
                  dataKey="upvotes"
                  name="Upvotes & Likes"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#upvotesGrad)"
                />
              )}

              {metricTab === 'interactions' && (
                <Area
                  type="monotone"
                  dataKey="comments"
                  name="Comments Count"
                  stroke="#eab308"
                  strokeWidth={2}
                  fillOpacity={0.2}
                  fill="#eab308"
                />
              )}

              {metricTab === 'revenue' && (
                <Area
                  type="monotone"
                  dataKey="tipsAmount"
                  name="Daily Tips ($)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#tipsGrad)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SECTION 2: SUBSCRIPTION GROWTH & MONETIZATION DYNAMICS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subscriptions Stacked Bar + MRR Line Chart */}
        <div className="lg:col-span-2 bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800/80 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span>Section 2</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">Recurring Growth Engine</span>
              </div>
              <h2 className="text-lg font-semibold text-neutral-100 flex items-center gap-2">
                <span>Subscription Growth & MRR Breakdown</span>
                <span className="text-[10px] font-mono bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded">DEMO</span>
              </h2>
            </div>
            <div className="text-xs text-neutral-400 flex items-center gap-2">
              <span>Tier split:</span>
              <span className="text-cyan-400 font-medium">Pro ($9.99/mo)</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-400 font-medium">VIP ($24.99/mo)</span>
            </div>
          </div>

          <div className="h-72 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={subscriptionData}
                margin={{ top: 10, right: 15, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#737373"
                  tick={{ fill: '#a3a3a3', fontSize: 11 }}
                />
                <YAxis
                  yAxisId="subs"
                  stroke="#737373"
                  tick={{ fill: '#a3a3a3', fontSize: 11 }}
                  tickFormatter={(v) => `${v}`}
                />
                <YAxis
                  yAxisId="mrr"
                  orientation="right"
                  stroke="#10b981"
                  tick={{ fill: '#10b981', fontSize: 11 }}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomSubTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ paddingBottom: '10px', fontSize: '11px' }}
                />

                <Bar
                  yAxisId="subs"
                  dataKey="proSubscribers"
                  name="Pro Subscribers [DEMO]"
                  stackId="a"
                  fill="#06b6d4"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  yAxisId="subs"
                  dataKey="vipSubscribers"
                  name="VIP Subscribers [DEMO]"
                  stackId="a"
                  fill="#f59e0b"
                  radius={[3, 3, 0, 0]}
                />
                <Line
                  yAxisId="mrr"
                  type="monotone"
                  dataKey="mrr"
                  name="MRR ($ USD) [DEMO]"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 3, fill: '#10b981' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-2 border-t border-neutral-800 text-xs text-neutral-400 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span>Average Monthly Churn: </span>
              <span className="font-mono text-emerald-400 font-semibold">0.9% [DEMO]</span>
            </div>
            <div>
              <span>Free-to-Paid Conversion: </span>
              <span className="font-mono text-cyan-400 font-semibold">15.7% [DEMO]</span>
            </div>
          </div>
        </div>

        {/* Tier Distribution & Device Ecosystem */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <span>Ecosystem</span>
              <span aria-hidden="true">·</span>
              <span className="text-cyan-400">Cross-Platform Sync</span>
            </div>
            <h3 className="text-base font-semibold text-neutral-100 mt-0.5 flex items-center gap-2">
              <span>Device Distribution (iOS, Android, Web)</span>
              <span className="text-[10px] font-mono bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded">DEMO</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              Active sessions synchronizing design documents and encrypted scanner archives (DEMO).
            </p>

            <div className="mt-5 space-y-4">
              {deviceDistributions.map((item) => (
                <div key={item.device} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-300 font-medium">{item.device}</span>
                    <span className="font-mono text-neutral-400">
                      {item.share}% [DEMO] <span className="text-emerald-400 font-mono">(+{item.growth}% [DEMO])</span>
                    </span>
                  </div>
                  <div className="w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-neutral-800">
                    <div
                      className={`h-full rounded-full ${
                        item.device === 'Web Desktop'
                          ? 'bg-indigo-500'
                          : item.device === 'iOS Mobile'
                          ? 'bg-cyan-500'
                          : item.device === 'Android Mobile'
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${item.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Upgrade / Plan CTA Card */}
          <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400 font-medium">Your Current Account</span>
              <span className="text-amber-400 font-semibold uppercase text-[11px] tracking-wider">
                {userTier.toUpperCase()} CREATOR
              </span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Unlock unlimited AI inpainting, zero-fee subscription billing, and 4K vector scanner export.
            </p>
            <button
              onClick={onUpgradePlan}
              className="w-full py-2 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-semibold rounded-md transition-colors"
            >
              Manage Tiers & Payment Gateways
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 3: CONTENT PERFORMANCE TRENDS & ASSET LEADERBOARD */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <span>Section 3</span>
              <span aria-hidden="true">·</span>
              <span className="text-rose-400">Catalog Performance</span>
            </div>
            <h2 className="text-lg font-semibold text-neutral-100">
              Content Performance Trends by Category & Tier
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Comparative analysis of templates, scanned docs, exclusive media, and AI tools.
            </p>
          </div>

          {/* Category & Tier Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-lg p-1 text-xs">
              <button
                onClick={() => setContentCategoryFilter('all')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  contentCategoryFilter === 'all'
                    ? 'bg-neutral-800 text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                All Types
              </button>
              <button
                onClick={() => setContentCategoryFilter('template')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  contentCategoryFilter === 'template'
                    ? 'bg-neutral-800 text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                Templates
              </button>
              <button
                onClick={() => setContentCategoryFilter('scanned_doc')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  contentCategoryFilter === 'scanned_doc'
                    ? 'bg-neutral-800 text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                Scans
              </button>
              <button
                onClick={() => setContentCategoryFilter('exclusive_media')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  contentCategoryFilter === 'exclusive_media'
                    ? 'bg-neutral-800 text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                Exclusive
              </button>
              <button
                onClick={() => setContentCategoryFilter('ai_preset')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  contentCategoryFilter === 'ai_preset'
                    ? 'bg-neutral-800 text-neutral-100'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                AI Tools
              </button>
            </div>

            <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-lg p-1 text-xs">
              {(['all', 'free', 'pro', 'vip'] as const).map((tier) => (
                <button
                  key={tier}
                  onClick={() => setContentTierFilter(tier)}
                  className={`px-2.5 py-1 rounded-md uppercase text-[11px] font-medium transition-all ${
                    contentTierFilter === tier
                      ? 'bg-neutral-800 text-neutral-100'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Revenue Bar Chart */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-neutral-300 flex items-center gap-2">
            <span>Revenue Generated by Content Category ($ USD)</span>
            <span className="text-[10px] font-mono bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded">DEMO</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryPerformanceData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis
                  dataKey="category"
                  stroke="#737373"
                  tick={{ fill: '#a3a3a3', fontSize: 11 }}
                />
                <YAxis
                  stroke="#737373"
                  tick={{ fill: '#a3a3a3', fontSize: 11 }}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171717',
                    borderColor: '#404040',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Total Revenue (DEMO)']}
                />
                <Bar dataKey="revenue" name="Revenue [DEMO]" radius={[4, 4, 0, 0]}>
                  {categoryPerformanceData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        index === 0
                          ? '#6366f1'
                          : index === 1
                          ? '#06b6d4'
                          : index === 2
                          ? '#f43f5e'
                          : index === 3
                          ? '#10b981'
                          : '#eab308'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Content Asset Performance Table */}
        <div className="overflow-x-auto border border-neutral-800 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-950 text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="py-3 px-4 font-medium">Asset Title & Category</th>
                <th className="py-3 px-3 font-medium">Tier</th>
                <th className="py-3 px-3 font-medium text-right">Views [DEMO]</th>
                <th className="py-3 px-3 font-medium text-right">Upvotes [DEMO]</th>
                <th className="py-3 px-3 font-medium text-right">Conversion [DEMO]</th>
                <th className="py-3 px-3 font-medium text-right">Direct Revenue [DEMO]</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80 bg-neutral-900/40">
              {filteredContent.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-neutral-850/60 transition-colors cursor-pointer"
                  onClick={() => setSelectedAsset(item)}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-10 h-10 rounded object-cover border border-neutral-800 shrink-0"
                      />
                      <div>
                        <div className="font-medium text-neutral-200 line-clamp-1">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-neutral-500 mt-0.5">
                          <span>{item.category}</span>
                          <span className="mx-1">·</span>
                          <span>Ratio: {item.aspectRatio}</span>
                          <span className="mx-1">·</span>
                          <span>{item.downloads.toLocaleString()} downloads [DEMO]</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`text-[11px] font-mono uppercase font-semibold ${
                        item.tier === 'vip'
                          ? 'text-amber-400'
                          : item.tier === 'pro'
                          ? 'text-cyan-400'
                          : 'text-neutral-400'
                      }`}
                    >
                      {item.tier}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-neutral-300">
                    {item.views.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-neutral-300">
                    {item.upvotes.toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-emerald-400 font-medium">
                    {item.conversionRate}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-medium text-neutral-100">
                    ${item.revenue.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAsset(item);
                      }}
                      className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded text-xs transition-colors"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Asset Drilldown Modal */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs text-neutral-500 uppercase tracking-wider font-mono">
                  Asset Telemetry · ID: {selectedAsset.id}
                </span>
                <h3 className="text-base font-bold text-neutral-100 mt-1">
                  {selectedAsset.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedAsset(null)}
                className="text-neutral-400 hover:text-neutral-200 text-lg leading-none"
              >
                ✕
              </button>
            </div>

            <div className="aspect-video w-full rounded-lg overflow-hidden border border-neutral-800 bg-neutral-950">
              <img
                src={selectedAsset.thumbnail}
                alt={selectedAsset.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-neutral-950 border border-neutral-800/80 rounded-lg p-3">
                <span className="text-neutral-500 block mb-1">Tier Access</span>
                <span className="font-semibold uppercase text-neutral-200 flex items-center gap-1.5">
                  {selectedAsset.tier === 'free' ? (
                    <Unlock className="w-3.5 h-3.5 text-neutral-400" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  {selectedAsset.tier}
                </span>
              </div>
              <div className="bg-neutral-950 border border-neutral-800/80 rounded-lg p-3">
                <span className="text-neutral-500 block mb-1">Direct Sales / Tips</span>
                <span className="font-mono font-bold text-emerald-400">
                  ${selectedAsset.revenue.toLocaleString()}
                </span>
              </div>
              <div className="bg-neutral-950 border border-neutral-800/80 rounded-lg p-3">
                <span className="text-neutral-500 block mb-1">Total Downloads</span>
                <span className="font-mono font-semibold text-neutral-200">
                  {selectedAsset.downloads.toLocaleString()} units
                </span>
              </div>
              <div className="bg-neutral-950 border border-neutral-800/80 rounded-lg p-3">
                <span className="text-neutral-500 block mb-1">Subscriber Conversion</span>
                <span className="font-mono font-bold text-cyan-400">
                  {selectedAsset.conversionRate}%
                </span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedAsset(null)}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs rounded-md transition-colors"
              >
                Close
              </button>
              {onOpenStudio && (
                <button
                  onClick={() => {
                    setSelectedAsset(null);
                    onOpenStudio();
                  }}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-md transition-colors"
                >
                  Open in Canva Studio
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
