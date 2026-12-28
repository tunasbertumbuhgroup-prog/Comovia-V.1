import { DriveApiError } from './googleDriveApi';

async function parseApiError(res: Response, fallback: string): Promise<DriveApiError> {
  let msg = `${fallback} (${res.status}).`;
  try {
    const body = await res.json();
    if (body?.error?.message) msg = String(body.error.message);
  } catch {
    // Keep status fallback
  }
  return new DriveApiError(msg, res.status);
}

// ============================================================================
// GOOGLE DOCS API (v1)
// ============================================================================

export interface DocSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface DocDetail {
  documentId: string;
  title: string;
  plainText: string;
  endIndex: number;
}

function escapeDriveQ(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function listUserDocs(token: string, search?: string): Promise<DocSummary[]> {
  const clauses = ["mimeType = 'application/vnd.google-apps.document'", 'trashed = false'];
  if (search?.trim()) clauses.push(`name contains '${escapeDriveQ(search.trim())}'`);
  const params = new URLSearchParams({
    q: clauses.join(' and '),
    pageSize: '25',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,modifiedTime,webViewLink)',
  });
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseApiError(res, 'Failed to list Google Docs');
  const data = (await res.json()) as { files?: DocSummary[] };
  return Array.isArray(data.files) ? data.files : [];
}

function extractDocText(bodyContent: unknown): { text: string; endIndex: number } {
  if (!Array.isArray(bodyContent)) return { text: '', endIndex: 1 };
  const parts: string[] = [];
  let maxEnd = 1;
  for (const el of bodyContent) {
    const item = el as {
      endIndex?: number;
      paragraph?: { elements?: Array<{ textRun?: { content?: string } }> };
    };
    if (typeof item.endIndex === 'number' && item.endIndex > maxEnd) {
      maxEnd = item.endIndex;
    }
    if (item.paragraph?.elements) {
      for (const pe of item.paragraph.elements) {
        if (pe.textRun?.content) parts.push(pe.textRun.content);
      }
    }
  }
  return { text: parts.join(''), endIndex: Math.max(1, maxEnd - 1) };
}

export async function getDocDetail(token: string, documentId: string): Promise<DocDetail> {
  const res = await fetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseApiError(res, 'Failed to read Google Doc');
  const data = (await res.json()) as {
    documentId: string;
    title?: string;
    body?: { content?: unknown };
  };
  const { text, endIndex } = extractDocText(data.body?.content);
  return {
    documentId: data.documentId,
    title: data.title ?? 'Untitled Document',
    plainText: text,
    endIndex,
  };
}

export async function createGoogleDoc(
  token: string,
  title: string,
  initialText?: string
): Promise<DocDetail> {
  const res = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: title.trim() }),
  });
  if (!res.ok) throw await parseApiError(res, 'Failed to create Google Doc');
  const created = (await res.json()) as { documentId: string; title?: string };

  if (initialText?.trim()) {
    await appendTextToDoc(token, created.documentId, initialText.trim(), 1);
  }
  return getDocDetail(token, created.documentId);
}

export async function appendTextToDoc(
  token: string,
  documentId: string,
  text: string,
  insertIndex?: number
): Promise<void> {
  let idx = insertIndex;
  if (idx === undefined) {
    const detail = await getDocDetail(token, documentId);
    idx = detail.endIndex;
  }
  const res = await fetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              location: { index: Math.max(1, idx) },
              text: idx > 1 ? `\n\n${text}` : text,
            },
          },
        ],
      }),
    }
  );
  if (!res.ok) throw await parseApiError(res, 'Failed to update Google Doc');
}

// ============================================================================
// GMAIL API (v1)
// ============================================================================

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  snippet: string;
}

function getHeader(headers: Array<{ name?: string; value?: string }> | undefined, name: string): string {
  const found = headers?.find((h) => h.name?.toLowerCase() === name.toLowerCase());
  return found?.value ?? '';
}

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function listGmailMessages(
  token: string,
  query = '',
  maxResults = 15
): Promise<GmailMessageSummary[]> {
  const params = new URLSearchParams({ maxResults: String(maxResults) });
  if (query.trim()) params.set('q', query.trim());
  const listRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!listRes.ok) throw await parseApiError(listRes, 'Failed to list Gmail messages');
  const listData = (await listRes.json()) as { messages?: Array<{ id: string; threadId: string }> };
  const ids = listData.messages ?? [];
  if (ids.length === 0) return [];

  const details = await Promise.all(
    ids.map(async (item) => {
      const dRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(item.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Date`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!dRes.ok) return null;
      const d = (await dRes.json()) as {
        id: string;
        threadId: string;
        snippet?: string;
        payload?: { headers?: Array<{ name?: string; value?: string }> };
      };
      return {
        id: d.id,
        threadId: d.threadId,
        subject: getHeader(d.payload?.headers, 'Subject') || '(No Subject)',
        from: getHeader(d.payload?.headers, 'From'),
        to: getHeader(d.payload?.headers, 'To'),
        date: getHeader(d.payload?.headers, 'Date'),
        snippet: d.snippet ?? '',
      } as GmailMessageSummary;
    })
  );
  return details.filter((m): m is GmailMessageSummary => Boolean(m));
}

function buildMimeRaw(to: string, subject: string, body: string): string {
  const mime = [
    `To: ${to.trim()}`,
    `Subject: ${subject.trim()}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'MIME-Version: 1.0',
    '',
    body,
  ].join('\r\n');
  return encodeBase64Url(mime);
}

export async function createGmailDraft(
  token: string,
  to: string,
  subject: string,
  body: string
): Promise<void> {
  const raw = buildMimeRaw(to, subject, body);
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message: { raw } }),
  });
  if (!res.ok) throw await parseApiError(res, 'Failed to save Gmail draft');
}

export async function sendGmailMessage(
  token: string,
  to: string,
  subject: string,
  body: string
): Promise<void> {
  const raw = buildMimeRaw(to, subject, body);
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });
  if (!res.ok) throw await parseApiError(res, 'Failed to send Gmail message');
}

// ============================================================================
// GOOGLE CALENDAR API (v3)
// ============================================================================

export interface CalendarEventItem {
  id: string;
  summary?: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
}

export async function listUpcomingCalendarEvents(
  token: string,
  maxResults = 20
): Promise<CalendarEventItem[]> {
  const params = new URLSearchParams({
    singleEvents: 'true',
    orderBy: 'startTime',
    timeMin: new Date().toISOString(),
    maxResults: String(maxResults),
  });
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw await parseApiError(res, 'Failed to list Calendar events');
  const data = (await res.json()) as { items?: CalendarEventItem[] };
  return Array.isArray(data.items) ? data.items : [];
}

export async function createCalendarEvent(
  token: string,
  payload: {
    summary: string;
    description?: string;
    location?: string;
    startIso: string;
    endIso: string;
  }
): Promise<CalendarEventItem> {
  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      summary: payload.summary.trim(),
      description: payload.description?.trim() || undefined,
      location: payload.location?.trim() || undefined,
      start: { dateTime: payload.startIso },
      end: { dateTime: payload.endIso },
    }),
  });
  if (!res.ok) throw await parseApiError(res, 'Failed to create Calendar event');
  return (await res.json()) as CalendarEventItem;
}

export async function deleteCalendarEvent(token: string, eventId: string): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) throw await parseApiError(res, 'Failed to delete Calendar event');
}
