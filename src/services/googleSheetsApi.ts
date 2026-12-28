import { DriveApiError } from './googleDriveApi';

export interface SpreadsheetSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SheetTabInfo {
  sheetId: number;
  title: string;
  rowCount?: number;
  columnCount?: number;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl?: string;
  sheets: SheetTabInfo[];
}

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';

function quoteSheetTitle(title: string): string {
  const escaped = title.replace(/'/g, "''");
  return `'${escaped}'`;
}

function escapeDriveQueryValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function parseError(res: Response, fallback: string): Promise<DriveApiError> {
  let msg = `${fallback} (${res.status}).`;
  try {
    const body = await res.json();
    if (body?.error?.message) msg = String(body.error.message);
  } catch {
    // Keep fallback
  }
  return new DriveApiError(msg, res.status);
}

export async function listUserSpreadsheets(
  token: string,
  search?: string
): Promise<SpreadsheetSummary[]> {
  const clauses = [
    "mimeType = 'application/vnd.google-apps.spreadsheet'",
    'trashed = false',
  ];
  const q = search?.trim() ?? '';
  if (q) {
    clauses.push(`name contains '${escapeDriveQueryValue(q)}'`);
  }
  const params = new URLSearchParams({
    q: clauses.join(' and '),
    pageSize: '30',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,modifiedTime,webViewLink)',
  });
  const res = await fetch(`${DRIVE_API_BASE}/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseError(res, 'Failed to list Google Sheets');
  const data = (await res.json()) as { files?: SpreadsheetSummary[] };
  return Array.isArray(data.files) ? data.files : [];
}

export async function getSpreadsheetMetadata(
  token: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const params = new URLSearchParams({
    fields: 'spreadsheetId,properties.title,spreadsheetUrl,sheets.properties(sheetId,title,gridProperties)',
  });
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw await parseError(res, 'Failed to read spreadsheet metadata');
  const data = (await res.json()) as {
    spreadsheetId: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{
      properties?: {
        sheetId?: number;
        title?: string;
        gridProperties?: { rowCount?: number; columnCount?: number };
      };
    }>;
  };
  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title ?? 'Untitled Spreadsheet',
    spreadsheetUrl: data.spreadsheetUrl,
    sheets: (data.sheets ?? []).map((s, idx) => ({
      sheetId: s.properties?.sheetId ?? idx,
      title: s.properties?.title ?? `Sheet ${idx + 1}`,
      rowCount: s.properties?.gridProperties?.rowCount,
      columnCount: s.properties?.gridProperties?.columnCount,
    })),
  };
}

export async function readSheetValues(
  token: string,
  spreadsheetId: string,
  sheetTitle: string,
  range = 'A1:Z200'
): Promise<string[][]> {
  const fullRange = encodeURIComponent(`${quoteSheetTitle(sheetTitle)}!${range}`);
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${fullRange}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw await parseError(res, 'Failed to read sheet values');
  const data = (await res.json()) as { values?: string[][] };
  return Array.isArray(data.values) ? data.values : [];
}

export async function createSpreadsheet(
  token: string,
  title: string,
  tabTitles?: string[]
): Promise<SpreadsheetMetadata> {
  const sheets =
    tabTitles && tabTitles.length > 0
      ? tabTitles.map((t) => ({ properties: { title: t } }))
      : undefined;

  const res = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title: title.trim() },
      ...(sheets ? { sheets } : {}),
    }),
  });
  if (!res.ok) throw await parseError(res, 'Failed to create spreadsheet');
  const data = (await res.json()) as {
    spreadsheetId: string;
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  };
  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title ?? title,
    spreadsheetUrl: data.spreadsheetUrl,
    sheets: (data.sheets ?? []).map((s, idx) => ({
      sheetId: s.properties?.sheetId ?? idx,
      title: s.properties?.title ?? `Sheet ${idx + 1}`,
    })),
  };
}

export async function appendSheetRows(
  token: string,
  spreadsheetId: string,
  sheetTitle: string,
  rows: Array<Array<string | number>>
): Promise<void> {
  const range = encodeURIComponent(`${quoteSheetTitle(sheetTitle)}!A1`);
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );
  if (!res.ok) throw await parseError(res, 'Failed to append rows');
}

export function indexToColumnLetter(colIdx: number): string {
  let n = colIdx + 1;
  let result = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

export async function updateSheetCell(
  token: string,
  spreadsheetId: string,
  sheetTitle: string,
  rowIdxZeroBased: number,
  colIdxZeroBased: number,
  value: string
): Promise<void> {
  const cellRef = `${indexToColumnLetter(colIdxZeroBased)}${rowIdxZeroBased + 1}`;
  const range = encodeURIComponent(`${quoteSheetTitle(sheetTitle)}!${cellRef}`);
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [[value]] }),
    }
  );
  if (!res.ok) throw await parseError(res, 'Failed to update cell');
}
