import { useState, useEffect, useCallback } from "react";
import { KPICard } from "@/components/wallboard/KPICard";
import { AgentRow } from "@/components/wallboard/AgentRow";
import {
  Phone,
  Users,
  Activity,
  Clock,
  Database,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import { fetchWallboardData, WallboardParams, AgentData, KPIData } from "@/services/api";
import { parseWallboardHTML, parseWallboardHTMLFallback } from "@/services/htmlParser";

interface WallboardState {
  agents: AgentData[];
  kpis: KPIData;
  debug?: any; // Added debug info
  loading: boolean;
  error: string | null;
  lastUpdate: Date | null;
}

const Index = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Wallboard State
  const [wallboardState, setWallboardState] = useState<WallboardState>({
    agents: [],
    kpis: {},
    loading: true,
    error: null,
    lastUpdate: null,
  });

  // Debug State
  const [showDebug, setShowDebug] = useState(false);
  const [rawHTML, setRawHTML] = useState<string>('');

  // Configuration
  const [refreshRate] = useState<number>(40);
  const [params] = useState<WallboardParams>({
    DB: 0,
    groups: ['ALL-ACTIVE'],
    user_group_filter: ['ALL-GROUPS'],
    ingroup_filter: ['ALL-INGROUPS'],
    adastats: 1,
    with_inbound: 'Y',
    report_display_type: 'HTML',
  });

  const loadWallboardData = useCallback(async () => {
    try {
      setWallboardState(prev => ({ ...prev, loading: true, error: null }));
      const html = await fetchWallboardData(params);
      setRawHTML(html); // Store raw HTML for debugging

      let parsedData;
      try {
        parsedData = parseWallboardHTML(html);
      } catch (parseError) {
        console.warn('Primary parser failed, trying fallback:', parseError);
        parsedData = parseWallboardHTMLFallback(html);
      }
      setWallboardState({
        agents: parsedData.agents,
        kpis: parsedData.kpis,
        debug: parsedData.debug, // Store debug info
        loading: false,
        error: null,
        lastUpdate: new Date(),
      });
    } catch (error) {
      console.error('Error loading wallboard data:', error);
      setWallboardState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load data',
      }));
    }
  }, [params]);

  useEffect(() => { loadWallboardData(); }, [loadWallboardData]);
  useEffect(() => {
    const interval = setInterval(() => loadWallboardData(), refreshRate * 1000);
    return () => clearInterval(interval);
  }, [loadWallboardData, refreshRate]);
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { agents, kpis } = wallboardState;
  const totalAgents = kpis.totalAgents ?? agents.length;
  const activeAgents = kpis.activeCalls ?? agents.filter((a) => a.status === "INCALL").length;
  const readyAgents = kpis.readyAgents ?? agents.filter((a) => a.status === "READY").length;
  const pausedAgents = kpis.pausedAgents ?? agents.filter((a) => a.status === "PAUSED").length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded shadow-sm text-white">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-800 leading-none">
                  Real-Time Wallboard
                </h1>
                <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mt-1">
                  <Clock className="w-3 h-3" />
                  <span>{currentTime.toLocaleTimeString()}</span>
                  <span>•</span>
                  <span>{currentTime.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {wallboardState.lastUpdate && (
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Last Update</p>
                  <p className="text-xs font-mono text-slate-600 font-bold">
                    {wallboardState.lastUpdate.toLocaleTimeString()}
                  </p>
                </div>
              )}
              <button
                onClick={loadWallboardData}
                disabled={wallboardState.loading}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                title="Refresh Data"
              >
                <RefreshCw className={`w-4 h-4 text-slate-400 ${wallboardState.loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-6 py-8 space-y-8">

        {/* Error Display */}
        {wallboardState.error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="font-medium">{wallboardState.error}</p>
            </div>
            <button onClick={loadWallboardData} className="text-sm underline font-semibold hover:text-red-900 transition-colors">Retry</button>
          </div>
        )}

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
          <KPICard title="Calls Today" value={kpis.callsToday?.toLocaleString() ?? 0} icon={Phone} variant="blue" />
          <KPICard title="Hopper" value={kpis.hopper?.toLocaleString() ?? 0} icon={Database} variant="yellow" />
          <KPICard title="Active Calls" value={activeAgents} icon={Activity} variant="green" />
          <KPICard title="Total Agents" value={totalAgents} icon={Users} variant="grey" />
          <KPICard title="Ready" value={readyAgents} variant="blue" />
          <KPICard title="Paused" value={pausedAgents} variant="yellow" />

          {/* Split Card for Dropped / Answered */}
          <div className="flex flex-col gap-2">
            <div className="flex-1 bg-red-50 border border-red-100 rounded-md px-3 py-2 flex justify-between items-center shadow-sm">
              <span className="text-[10px] font-bold text-red-700 uppercase tracking-wider">Dropped</span>
              <span className="font-mono font-bold text-red-900 text-sm">{kpis.droppedPercent ?? "0.0%"}</span>
            </div>
            <div className="flex-1 bg-emerald-50 border border-emerald-100 rounded-md px-3 py-2 flex justify-between items-center shadow-sm">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Answered</span>
              <span className="font-mono font-bold text-emerald-900 text-sm">{kpis.answeredPercent ?? "0.0%"}</span>
            </div>
          </div>
        </div>

        {/* Live Queue Stats & Agent Status - Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Call Statistics Panel */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-slate-800 mb-6 pb-2 border-b border-slate-100 text-sm">Call Statistics</h3>
            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
              <PanelStat label="Calls Landed" value={kpis.callsLanded ?? 0} color="text-slate-900" />
              <PanelStat label="Answered" value={kpis.callsAnswered ?? 0} color="text-blue-600" />
              <PanelStat label="Abandoned" value={kpis.callsAbandoned ?? 0} color="text-red-600" />
              <PanelStat label="Queue Wait" value={kpis.queueWait ?? 0} color="text-amber-500" />
            </div>
          </div>

          {/* Queue Performance Panel */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-slate-800 mb-6 pb-2 border-b border-slate-100 text-sm">Queue Performance</h3>
            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
              <PanelStat label="Avg Talk" value={kpis.avgTalk ?? 0} color="text-slate-900" />
              <PanelStat label="Avg Wait" value={kpis.avgWait ?? 0} color="text-slate-900" />
              <PanelStat label="Max Wait" value={kpis.maxWait ?? 0} color="text-amber-500" />
              <PanelStat label="Service Level" value={kpis.serviceLevel ?? "0.0%"} color="text-green-600" />
            </div>
          </div>

          {/* Agent Status Panel */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="font-bold text-slate-800 mb-6 pb-2 border-b border-slate-100 text-sm">Queue Agent Status</h3>
            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
              <PanelStat label="Total In Queue" value={kpis.agentsInQueue ?? 0} color="text-slate-900" />
              <PanelStat label="Agents Free" value={kpis.agentsFree ?? 0} color="text-blue-600" />
              <PanelStat label="On ACW" value={kpis.agentsInACW ?? 0} color="text-slate-600" />
              <PanelStat label="Outbound" value={kpis.agentsOutbound ?? 0} color="text-purple-600" />
            </div>
          </div>
        </div>

        {/* Agent Table Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-800">
              Agent Detail <span className="text-sm font-normal text-slate-500 ml-1">({agents.length} Online)</span>
            </h2>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#f8f9fa] border-b border-slate-200">
                  <tr>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-32">Station</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">User</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Session ID</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Time</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Campaign</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Calls</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Inb Calls</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Hold</th>
                    <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">In-Group</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {wallboardState.loading && agents.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-12 text-center text-slate-500">
                        <div className="flex flex-col items-center gap-2">
                          <RefreshCw className="w-6 h-6 animate-spin text-blue-500 opacity-50" />
                          <p className="text-sm font-medium">Loading data...</p>
                        </div>
                      </td>
                    </tr>
                  ) : agents.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-12 text-center">
                        <p className="text-slate-400 font-medium">No active agents</p>
                      </td>
                    </tr>
                  ) : (
                    agents.map((agent, index) => (
                      <AgentRow key={`${agent.sip}-${index}`} {...agent} />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Debug Section */}
        <div className="mt-8 text-center pb-8 border-t border-slate-200 pt-8">
          <button
            onClick={() => setShowDebug(!showDebug)}
            className="px-4 py-2 bg-slate-100 text-slate-500 rounded text-xs font-bold uppercase tracking-wider hover:bg-slate-200 transition-colors"
          >
            {showDebug ? 'Hide Debug Info' : 'Show Debug Info'}
          </button>

          {showDebug && (
            <div className="mt-4 p-4 bg-slate-900 rounded-lg text-left overflow-hidden shadow-xl mx-auto max-w-4xl">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-white font-bold">Debug Info</h4>
                <span className="text-xs text-slate-500">HTML Length: {rawHTML.length} chars</span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-slate-800 p-2 rounded">
                  <p className="text-xs text-slate-400">Tables Found</p>
                  <p className="text-lg font-mono text-green-400">{(rawHTML.match(/<table/gi) || []).length}</p>
                </div>
                <div className="bg-slate-800 p-2 rounded">
                  <p className="text-xs text-slate-400">Agents Parsed</p>
                  <p className="text-lg font-mono text-blue-400">{agents.length}</p>
                </div>
              </div>

              {wallboardState.debug && (
                <div className="mb-4 p-2 bg-slate-800 rounded">
                  <p className="text-xs text-slate-400 mb-1">Table Scan Log:</p>
                  <pre className="text-[10px] text-pink-300 overflow-x-auto whitespace-pre-wrap mb-2">
                    {JSON.stringify(wallboardState.debug.tableScan, null, 2)}
                  </pre>

                  <p className="text-xs text-slate-400 mb-1">Detected Columns (Last Valid Table):</p>
                  <pre className="text-[10px] text-yellow-300 overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(wallboardState.debug.colMap, null, 2)}
                  </pre>
                </div>
              )}

              <p className="text-slate-400 text-xs mb-1">Raw HTML Response (First 10000 chars):</p>
              <textarea
                className="w-full h-96 bg-black text-green-500 font-mono text-[10px] p-4 rounded border border-slate-700 focus:outline-none focus:border-blue-500"
                value={rawHTML.substring(0, 10000)} // Show more content
                readOnly
              />
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

// Simple Stat Component for the Panels
const PanelStat = ({ label, value, color }: { label: string, value: string | number, color: string }) => (
  <div>
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
    <p className={`text-2xl font-bold font-mono ${color}`}>{value}</p>
  </div>
);

export default Index;
