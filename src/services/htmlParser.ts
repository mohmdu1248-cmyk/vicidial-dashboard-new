/**
 * HTML Parser for extracting structured data from PHP backend HTML response
 * This parser is designed to work with the HTML output from AST_timeonVDADall.php
 */

import { AgentData, KPIData } from './api';

/**
 * Parse HTML content from PHP backend to extract agent and KPI data
 */
export const parseWallboardHTML = (html: string): { agents: AgentData[]; kpis: KPIData; debug?: any } => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const agents: AgentData[] = [];
  const kpis: KPIData = {};

  // Debug variables (declared outside loop to be accessible in return)
  let debugHeaders: string[] = [];
  let debugColMap: Record<string, number> = {};

  // Method 1: Try to find agent data in tables
  const tables = doc.querySelectorAll('table');
  const tableScan: any[] = []; // Debug log for table scanning

  tables.forEach((table, tableIdx) => {
    const rows = Array.from(table.querySelectorAll('tr'));
    if (rows.length < 2) {
      tableScan.push({ index: tableIdx, status: 'skipped_too_short', rowCount: rows.length });
      return;
    }

    // FIND HEADER ROW: Scan all rows, not just first 5
    let headerIndex = -1;
    for (let i = 0; i < rows.length; i++) {
      const text = rows[i].textContent?.toUpperCase() || '';
      // Look for key columns. 'STATION' is usually unique to the agent table.
      // Relaxed check: JUST 'STATION' should be enough.
      if (text.includes('STATION')) {
        headerIndex = i;
        break;
      }
    }

    if (headerIndex === -1) {
      tableScan.push({ index: tableIdx, status: 'no_header_found', firstRow: rows[0]?.textContent?.substring(0, 50) });
      return;
    }

    // Identify indices from the found header row
    const headers = Array.from(rows[headerIndex].querySelectorAll('th, td'))
      .map(cell => cell.textContent?.toUpperCase().trim() || '');

    // Save for debug
    debugHeaders = headers;

    const colMap: Record<string, number> = {};
    headers.forEach((h, i) => {
      if (h.includes('STATION')) colMap.station = i;
      if (h.includes('SIP')) colMap.sip = i;
      if (h.includes('USER') || h.includes('AGENT')) colMap.agent = i;
      if (h.includes('PHONE') && !h.includes('CUST')) colMap.phone = i;
      if (h.includes('STATUS')) colMap.status = i;
      if (h.includes('CUST') || h.includes('CUSTOMER')) colMap.customer = i;
      if (h.includes('CAMPAIGN')) colMap.campaign = i;
      if (h.includes('MM:SS') || h.includes('TIME')) colMap.time = i;
      if (h.includes('CALLS')) colMap.calls = i;
      if (h.includes('SOURCE')) colMap.source = i;
      if (h.includes('LOGIN')) colMap.login = i;
      if (h.includes('MONITOR')) colMap.monitor = i;
      if (h.includes('SESSION')) colMap.sessionId = i;
      if (h.includes('INB') || (h.includes('INBOUND') && h.includes('CALLS'))) colMap.inbCalls = i;
      if (h.includes('HOLD')) colMap.hold = i;
      if (h.includes('HOLD')) colMap.hold = i;
      if (h.includes('IN-GROUP') || h.includes('INGROUP')) colMap.inGroup = i;
    });

    // Save for debug
    debugColMap = colMap;

    // Iterate rows starting AFTER the header
    for (let i = headerIndex + 1; i < rows.length; i++) {
      const row = rows[i];
      const cells = Array.from(row.querySelectorAll('td'));
      if (cells.length < 3) continue;

      const rowData: Partial<AgentData> = {};

      // Helper to get text safely
      const getVal = (idx?: number) => idx !== undefined && cells[idx] ? cells[idx].textContent?.trim() || '' : '';

      // Use mapped columns
      if (Object.keys(colMap).length > 3) {
        rowData.station = getVal(colMap.station);
        rowData.sip = getVal(colMap.sip);
        rowData.agent = getVal(colMap.agent);
        rowData.phone = getVal(colMap.phone);
        const statusCell = colMap.status !== undefined ? cells[colMap.status] : null;
        rowData.status = statusCell ? parseStatusFromCell(statusCell, statusCell.innerHTML) || 'OFFLINE' : 'OFFLINE';
        rowData.customer = getVal(colMap.customer);
        rowData.campaign = getVal(colMap.campaign);
        rowData.callTime = getVal(colMap.time);
        rowData.callsCount = getVal(colMap.calls);
        rowData.sourceId = getVal(colMap.source);
        rowData.loginTime = getVal(colMap.login);
        rowData.sourceId = getVal(colMap.source);
        rowData.loginTime = getVal(colMap.login);
        rowData.monitor = getVal(colMap.monitor);
        rowData.sessionId = getVal(colMap.sessionId);
        rowData.inbCalls = getVal(colMap.inbCalls);
        rowData.hold = getVal(colMap.hold);
        rowData.inGroup = getVal(colMap.inGroup);
      } else {
        // Fallback should be rare if we found the header row
        continue;
      }

      // VALIDATION: RELAXED
      // 1. Must have a reasonably valid SIP OR User OR Station OR Phone
      const hasId = (rowData.sip && rowData.sip.length > 1) ||
        (rowData.agent && rowData.agent !== '0' && rowData.agent !== 'Unknown') ||
        (rowData.station && rowData.station.length > 1);

      // 2. Ignore obvious summary rows
      const isSummaryRow = rowData.agent?.toLowerCase().includes('agents logged') || rowData.agent?.toLowerCase().includes('total');

      // 3. Ignore completely empty rows
      const isEmptyRow = !rowData.sip && !rowData.phone && !rowData.agent && rowData.status === 'OFFLINE';

      if ((hasId || !isEmptyRow) && !isSummaryRow) {
        agents.push({
          sip: rowData.sip || '',
          agent: rowData.agent || 'Unknown',
          status: rowData.status || 'OFFLINE',
          campaign: rowData.campaign || '',
          phone: rowData.phone || '—',
          customer: rowData.customer || '—',
          callTime: rowData.callTime || '00:00',
          station: rowData.station,
          monitor: rowData.monitor,
          sourceId: rowData.sourceId,
          loginTime: rowData.loginTime,
          callsCount: rowData.callsCount,
          userGroup: rowData.userGroup
        });
      }
    }
  });

  // Extract Stats via Regex from body text
  const bodyText = doc.body.textContent || '';
  const bodyHTML = doc.body.innerHTML;
  extractKPIsFromText(bodyText, bodyHTML, kpis);

  // Derived KPIs if not found
  if (!kpis.totalAgents) kpis.totalAgents = agents.length;
  if (!kpis.activeCalls) kpis.activeCalls = agents.filter(a => a.status === 'INCALL').length;

  return { agents, kpis, debug: { headers: debugHeaders, colMap: debugColMap, tableScan } };
};

const parseStatusFromCell = (cell: Element, html: string): AgentData['status'] | null => {
  const text = cell.textContent?.toUpperCase().trim() || '';
  const className = cell.className || '';
  const style = cell.getAttribute('style') || '';

  if (text.includes('READY')) return 'READY';
  if (text.includes('INCALL') || text.includes('IN CALL')) return 'INCALL';
  if (text.includes('PAUSED')) return 'PAUSED';
  if (text.includes('RINGING') || text.includes('RING')) return 'RINGING';
  if (text.includes('OFFLINE') || text.includes('DEAD')) return 'OFFLINE';

  if (className.includes('green') || style.includes('green') || style.includes('#00ff00')) return 'READY';
  if (className.includes('red') || style.includes('red') || style.includes('#ff0000')) return 'INCALL';
  if (className.includes('yellow') || style.includes('yellow') || style.includes('#ffff00')) return 'PAUSED';

  return null;
};

const extractKPIsFromText = (text: string, html: string, kpis: KPIData): void => {
  const parseNum = (regex: RegExp) => {
    const match = text.match(regex) || html.match(regex);
    return match ? parseInt(match[1].replace(/,/g, '')) : undefined;
  };
  const parseStr = (regex: RegExp) => {
    const match = text.match(regex) || html.match(regex);
    return match ? match[1] : undefined;
  };

  // Basic KPIs
  kpis.dialLevel = parseStr(/Dial\s*Level[:\s]+([\d.]+)/i);
  kpis.callsToday = parseNum(/Calls\s*Today[:\s]+([\d,]+)/i);
  kpis.hopper = parseNum(/Hopper[:\s]+([\d,]+)/i);
  kpis.droppedPercent = parseStr(/Dropped\s*(\%)?[:\s]+([\d.]+\%?)/i);
  kpis.answeredPercent = parseStr(/Answered\s*(\%)?[:\s]+([\d.]+\%?)/i);

  // Queue Stats (Call Statistics)
  kpis.callsLanded = parseNum(/Total\s*calls\s*landed[:\s]+([\d,]+)/i) || parseNum(/Calls[:\s]+([\d,]+)\s+Total calls landed/i);
  kpis.callsAnswered = parseNum(/Total\s*answered\s*calls[:\s]+([\d,]+)/i) || parseNum(/Answered[:\s]+([\d,]+)\s+Total answered/i);
  kpis.callsAbandoned = parseNum(/Total\s*abandoned\s*calls[:\s]+([\d,]+)/i) || parseNum(/Abandoned[:\s]+([\d,]+)\s+Total/i);
  kpis.queueWait = parseNum(/Queue\s*Wait[:\s]+([\d,]+)/i) || parseNum(/Wait[:\s]+([\d,]+)\s+Callers waiting/i);

  // Queue Performance
  kpis.avgTalk = parseNum(/Avg\s*Talk[:\s]+([\d,]+)/i);
  kpis.avgWait = parseNum(/Avg\s*Wait[:\s]+([\d,]+)/i);
  kpis.serviceLevel = parseStr(/Service\s*Lvl[:\s]+([\d.]+\s*\%?)/i);
  kpis.maxWait = parseNum(/Maximum\s*wait\s*time[:\s]+([\d,]+)/i);

  // Agent Status Summary (Specific counts) - Look for pattern "Agents 0" etc
  kpis.agentsInQueue = parseNum(/Agents[:\s]+([\d,]+)\s+Total/i);
  kpis.agentsFree = parseNum(/Free[:\s]+([\d,]+)/i);
  kpis.agentsInACW = parseNum(/ACW[:\s]+([\d,]+)/i);
  kpis.agentsOutbound = parseNum(/Outbound[:\s]+([\d,]+)/i);
};

export const parseWallboardHTMLFallback = (html: string) => {
  return parseWallboardHTML(html);
};
