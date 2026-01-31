/**
 * API Service for fetching real-time wallboard data from PHP backend
 */

export interface WallboardParams {
  RR?: number; // Refresh rate in seconds
  DB?: number; // Debug mode
  groups?: string[]; // Campaign groups
  user_group_filter?: string[]; // User group filters
  ingroup_filter?: string[]; // In-group filters
  adastats?: number; // Additional stats
  with_inbound?: 'Y' | 'N' | 'O'; // Inbound calls
  report_display_type?: string; // Display type
  [key: string]: any; // Allow other parameters
}

export interface AgentData {
  sip: string;
  agent: string;
  status: 'READY' | 'INCALL' | 'PAUSED' | 'RINGING' | 'OFFLINE';
  campaign: string;
  phone: string;
  customer: string;
  callTime: string;
  pauseCode?: string;
  server?: string;
  userGroup?: string;
  station?: string;
  monitor?: string;
  sourceId?: string;
  loginTime?: string;
  callsCount?: string;
  sessionId?: string; // Added from user request
  inbCalls?: string;  // Added from user request
  hold?: string;      // Added from user request
  inGroup?: string;   // Added from user request
}

export interface KPIData {
  dialLevel?: string;
  callsToday?: number;
  hopper?: number;
  totalAgents?: number;
  activeCalls?: number;
  readyAgents?: number;
  pausedAgents?: number;
  droppedPercent?: string;
  answeredPercent?: string;
  // Queue Stats
  callsLanded?: number;
  callsAnswered?: number;
  callsAbandoned?: number;
  queueWait?: number;
  avgTalk?: number;
  avgWait?: number;
  serviceLevel?: string;
  maxWait?: number;
  // Agent Status Summary
  agentsFree?: number;
  agentsInQueue?: number;
  agentsInACW?: number;
  agentsOutbound?: number;
}

export interface WallboardData {
  agents: AgentData[];
  kpis: KPIData;
  lastUpdate: Date;
}

import { getApiUrl, API_CONFIG } from '@/config/api';

/**
 * Fetch real-time data from PHP backend
 * This calls AST_timeonVDADall.php which is the AJAX endpoint
 */
export const fetchWallboardData = async (
  params: WallboardParams = {}
): Promise<string> => {
  const endpoint = getApiUrl(API_CONFIG.wallboardEndpoint);

  // Build query string from params
  const queryParams = new URLSearchParams();

  // Build query string exactly like wallboardv1.php does (line 1838)
  // Start with required parameters
  queryParams.append('RTajax', '1');
  queryParams.append('DB', String(params.DB || 0));

  // Add array parameters (groups, user_group_filter, ingroup_filter)
  if (params.groups && params.groups.length > 0) {
    params.groups.forEach(group => {
      queryParams.append('groups[]', group);
    });
  } else {
    queryParams.append('groups[]', 'ALL-ACTIVE');
  }

  if (params.user_group_filter && params.user_group_filter.length > 0) {
    params.user_group_filter.forEach(ug => {
      queryParams.append('user_group_filter[]', ug);
    });
  } else {
    queryParams.append('user_group_filter[]', 'ALL-GROUPS');
  }

  if (params.ingroup_filter && params.ingroup_filter.length > 0) {
    params.ingroup_filter.forEach(ig => {
      queryParams.append('ingroup_filter[]', ig);
    });
  } else {
    queryParams.append('ingroup_filter[]', 'ALL-INGROUPS');
  }

  // Add all other parameters (matching wallboardv1.php exactly)
  queryParams.append('adastats', String(params.adastats || 1));
  queryParams.append('SIPmonitorLINK', String(params.SIPmonitorLINK || ''));
  queryParams.append('IAXmonitorLINK', String(params.IAXmonitorLINK || ''));
  queryParams.append('usergroup', String(params.usergroup || ''));
  queryParams.append('UGdisplay', String(params.UGdisplay || 0));
  queryParams.append('UidORname', String(params.UidORname || 1));
  queryParams.append('orderby', String(params.orderby || 'timeup'));
  queryParams.append('SERVdisplay', String(params.SERVdisplay || 0));
  queryParams.append('CALLSdisplay', String(params.CALLSdisplay || 1));
  queryParams.append('PHONEdisplay', String(params.PHONEdisplay || 0));
  queryParams.append('MONITORdisplay', String(params.MONITORdisplay || 0));
  queryParams.append('CUSTPHONEdisplay', String(params.CUSTPHONEdisplay || 0));
  queryParams.append('CUSTINFOdisplay', String(params.CUSTINFOdisplay || 0));
  queryParams.append('with_inbound', params.with_inbound || 'Y');
  queryParams.append('monitor_active', String(params.monitor_active || ''));
  queryParams.append('monitor_phone', String(params.monitor_phone || ''));
  queryParams.append('ALLINGROUPstats', String(params.ALLINGROUPstats || 0));
  queryParams.append('DROPINGROUPstats', String(params.DROPINGROUPstats || 0));
  queryParams.append('NOLEADSalert', String(params.NOLEADSalert || ''));
  queryParams.append('ShowCustPhoneCode', String(params.ShowCustPhoneCode || 0));
  queryParams.append('CARRIERstats', String(params.CARRIERstats || 0));
  queryParams.append('PRESETstats', String(params.PRESETstats || 0));
  queryParams.append('AGENTtimeSTATS', String(params.AGENTtimeSTATS || 0));
  queryParams.append('AGENTlatency', String(params.AGENTlatency || 0));
  queryParams.append('parkSTATS', String(params.parkSTATS || 0));
  queryParams.append('SLAinSTATS', String(params.SLAinSTATS || 0));
  queryParams.append('INGROUPcolorOVERRIDE', String(params.INGROUPcolorOVERRIDE || 0));
  queryParams.append('droppedOFtotal', String(params.droppedOFtotal || 0));
  queryParams.append('report_display_type', params.report_display_type || 'HTML');

  // Note: RR (refresh rate) is not sent to the PHP endpoint
  // It's only used client-side for auto-refresh timing

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

    if (API_CONFIG.debug) {
      console.log('Fetching wallboard data from:', endpoint);
      console.log('Full URL will be:', window.location.origin + (endpoint.startsWith('/') ? endpoint : '/' + endpoint));
      console.log('Params:', params);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      },
      body: queryParams.toString(),
      credentials: 'include', // Include cookies for authentication
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();

    if (API_CONFIG.debug) {
      console.log('Received HTML response length:', html.length);
    }

    return html;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout - the server took too long to respond');
      }
      throw error;
    }
    console.error('Error fetching wallboard data:', error);
    throw new Error('Failed to fetch wallboard data');
  }
};

// HTML parsing is handled by htmlParser.ts
// Import parseWallboardHTML from there if needed

/**
 * Alternative: If the PHP backend can return JSON, use this instead
 * You would need to modify the PHP backend to support JSON output
 */
export const fetchWallboardDataJSON = async (
  params: WallboardParams = {}
): Promise<WallboardData> => {
  const endpoint = getApiUrl(API_CONFIG.wallboardEndpoint);

  // Add format=json parameter
  const queryParams = new URLSearchParams();
  queryParams.append('RTajax', '1');
  queryParams.append('format', 'json');

  // Add all other params...
  Object.keys(params).forEach(key => {
    const value = params[key];
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        value.forEach(v => queryParams.append(`${key}[]`, String(v)));
      } else {
        queryParams.append(key, String(value));
      }
    }
  });

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      },
      body: queryParams.toString(),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return {
      agents: data.agents || [],
      kpis: data.kpis || {},
      lastUpdate: new Date(),
    };
  } catch (error) {
    console.error('Error fetching wallboard data (JSON):', error);
    throw error;
  }
};

