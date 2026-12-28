import { DriveApiError } from './googleDriveApi';

async function parseErr(res: Response, fallback: string): Promise<DriveApiError> {
  let msg = `${fallback} (${res.status}).`;
  try {
    const body = await res.json();
    if (body?.error?.message) msg = String(body.error.message);
  } catch {
    // keep fallback
  }
  return new DriveApiError(msg, res.status);
}

// ============================================================================
// GOOGLE SLIDES (v1)
// ============================================================================

export interface SlideSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export async function listUserSlides(token: string): Promise<SlideSummary[]> {
  const params = new URLSearchParams({
    q: "mimeType = 'application/vnd.google-apps.presentation' and trashed = false",
    pageSize: '25',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,modifiedTime,webViewLink)',
  });
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseErr(res, 'Failed to list Google Slides');
  const data = (await res.json()) as { files?: SlideSummary[] };
  return Array.isArray(data.files) ? data.files : [];
}

export async function createPresentation(
  token: string,
  title: string
): Promise<{ presentationId: string; title: string; slideCount: number }> {
  const res = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: title.trim() }),
  });
  if (!res.ok) throw await parseErr(res, 'Failed to create Google Slides deck');
  const data = (await res.json()) as {
    presentationId: string;
    title?: string;
    slides?: unknown[];
  };
  return {
    presentationId: data.presentationId,
    title: data.title ?? title,
    slideCount: Array.isArray(data.slides) ? data.slides.length : 1,
  };
}

// ============================================================================
// GOOGLE TASKS (v1)
// ============================================================================

export interface GoogleTaskList {
  id: string;
  title: string;
}

export interface GoogleTaskItem {
  id: string;
  title: string;
  notes?: string;
  due?: string;
  status: 'needsAction' | 'completed';
}

export async function listTaskLists(token: string): Promise<GoogleTaskList[]> {
  const res = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseErr(res, 'Failed to list Google Task lists');
  const data = (await res.json()) as { items?: GoogleTaskList[] };
  return Array.isArray(data.items) ? data.items : [];
}

export async function listTasksInList(token: string, tasklistId: string): Promise<GoogleTaskItem[]> {
  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(tasklistId)}/tasks?showCompleted=true&maxResults=40`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw await parseErr(res, 'Failed to load tasks');
  const data = (await res.json()) as { items?: GoogleTaskItem[] };
  return Array.isArray(data.items) ? data.items : [];
}

export async function createGoogleTask(
  token: string,
  tasklistId: string,
  title: string,
  notes?: string
): Promise<GoogleTaskItem> {
  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(tasklistId)}/tasks`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.trim(), notes: notes?.trim() || undefined }),
    }
  );
  if (!res.ok) throw await parseErr(res, 'Failed to create task');
  return (await res.json()) as GoogleTaskItem;
}

export async function toggleGoogleTaskStatus(
  token: string,
  tasklistId: string,
  task: GoogleTaskItem
): Promise<void> {
  const nextStatus = task.status === 'completed' ? 'needsAction' : 'completed';
  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(tasklistId)}/tasks/${encodeURIComponent(task.id)}`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    }
  );
  if (!res.ok) throw await parseErr(res, 'Failed to update task');
}

export async function deleteGoogleTask(
  token: string,
  tasklistId: string,
  taskId: string
): Promise<void> {
  const res = await fetch(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(tasklistId)}/tasks/${encodeURIComponent(taskId)}`,
    { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw await parseErr(res, 'Failed to delete task');
}

// ============================================================================
// GOOGLE PEOPLE / CONTACTS (v1)
// ============================================================================

export interface GoogleContactItem {
  resourceName: string;
  displayName: string;
  email: string;
  phone: string;
  organization: string;
}

export async function listGoogleContacts(token: string): Promise<GoogleContactItem[]> {
  const res = await fetch(
    'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,organizations&pageSize=40',
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw await parseErr(res, 'Failed to list Google Contacts');
  const data = (await res.json()) as {
    connections?: Array<{
      resourceName: string;
      names?: Array<{ displayName?: string }>;
      emailAddresses?: Array<{ value?: string }>;
      phoneNumbers?: Array<{ value?: string }>;
      organizations?: Array<{ name?: string }>;
    }>;
  };
  return (data.connections ?? []).map((p) => ({
    resourceName: p.resourceName,
    displayName: p.names?.[0]?.displayName ?? '(No name)',
    email: p.emailAddresses?.[0]?.value ?? '',
    phone: p.phoneNumbers?.[0]?.value ?? '',
    organization: p.organizations?.[0]?.name ?? '',
  }));
}

export async function createGoogleContact(
  token: string,
  payload: { name: string; email?: string; phone?: string; organization?: string }
): Promise<void> {
  const res = await fetch('https://people.googleapis.com/v1/people:createContact', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      names: [{ givenName: payload.name.trim() }],
      ...(payload.email?.trim() ? { emailAddresses: [{ value: payload.email.trim() }] } : {}),
      ...(payload.phone?.trim() ? { phoneNumbers: [{ value: payload.phone.trim() }] } : {}),
      ...(payload.organization?.trim()
        ? { organizations: [{ name: payload.organization.trim() }] }
        : {}),
    }),
  });
  if (!res.ok) throw await parseErr(res, 'Failed to create Google Contact');
}

export async function deleteGoogleContact(token: string, resourceName: string): Promise<void> {
  const res = await fetch(
    `https://people.googleapis.com/v1/${resourceName}:deleteContact`,
    { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw await parseErr(res, 'Failed to delete Google Contact');
}

// ============================================================================
// GOOGLE FORMS (v1)
// ============================================================================

export interface FormSummary {
  id: string;
  name: string;
  webViewLink?: string;
}

export async function listUserForms(token: string): Promise<FormSummary[]> {
  const params = new URLSearchParams({
    q: "mimeType = 'application/vnd.google-apps.form' and trashed = false",
    pageSize: '25',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,webViewLink)',
  });
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseErr(res, 'Failed to list Google Forms');
  const data = (await res.json()) as { files?: FormSummary[] };
  return Array.isArray(data.files) ? data.files : [];
}

export async function getFormResponseCount(token: string, formId: string): Promise<number> {
  const safeId = encodeURIComponent(formId.trim());
  const res = await fetch(`https://forms.googleapis.com/v1/forms/${safeId}/responses`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseErr(res, 'Failed to fetch form responses');
  const data = (await res.json()) as { responses?: unknown[] };
  return Array.isArray(data.responses) ? data.responses.length : 0;
}

export async function createGoogleForm(
  token: string,
  title: string
): Promise<{ formId: string; responderUri?: string; title: string }> {
  const res = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ info: { title: title.trim() } }),
  });
  if (!res.ok) throw await parseErr(res, 'Failed to create Google Form');
  const data = (await res.json()) as {
    formId: string;
    responderUri?: string;
    info?: { title?: string };
  };
  return {
    formId: data.formId,
    responderUri: data.responderUri,
    title: data.info?.title ?? title,
  };
}

// ============================================================================
// GOOGLE MEET (v2)
// ============================================================================

export interface MeetSpaceInfo {
  name: string;
  meetingUri?: string;
  meetingCode?: string;
}

export async function createMeetSpace(token: string): Promise<MeetSpaceInfo> {
  const res = await fetch('https://meet.googleapis.com/v2/spaces', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  if (!res.ok) throw await parseErr(res, 'Failed to create Google Meet room');
  return (await res.json()) as MeetSpaceInfo;
}

// ============================================================================
// GOOGLE CHAT (v1) — requires Business/Enterprise Workspace & Chat app config
// ============================================================================

export interface ChatSpaceItem {
  name: string;
  displayName?: string;
  spaceType?: string;
}

export interface ChatMessageItem {
  name: string;
  text?: string;
  createTime?: string;
}

export async function listChatSpaces(token: string): Promise<ChatSpaceItem[]> {
  const res = await fetch('https://chat.googleapis.com/v1/spaces', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseErr(res, 'Failed to list Google Chat spaces');
  const data = (await res.json()) as { spaces?: ChatSpaceItem[] };
  return Array.isArray(data.spaces) ? data.spaces : [];
}

export async function listChatMessages(token: string, spaceName: string): Promise<ChatMessageItem[]> {
  const res = await fetch(`https://chat.googleapis.com/v1/${spaceName}/messages?pageSize=20`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseErr(res, 'Failed to read Chat messages');
  const data = (await res.json()) as { messages?: ChatMessageItem[] };
  return Array.isArray(data.messages) ? data.messages : [];
}

export async function sendChatMessage(
  token: string,
  spaceName: string,
  text: string
): Promise<void> {
  const res = await fetch(`https://chat.googleapis.com/v1/${spaceName}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: text.trim() }),
  });
  if (!res.ok) throw await parseErr(res, 'Failed to send Chat message');
}

// ============================================================================
// GOOGLE CLASSROOM (v1)
// ============================================================================

export interface ClassroomCourse {
  id: string;
  name: string;
  section?: string;
  alternateLink?: string;
}

export async function listClassroomCourses(token: string): Promise<ClassroomCourse[]> {
  const res = await fetch('https://classroom.googleapis.com/v1/courses?pageSize=25', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await parseErr(res, 'Failed to list Classroom courses');
  const data = (await res.json()) as { courses?: ClassroomCourse[] };
  return Array.isArray(data.courses) ? data.courses : [];
}
