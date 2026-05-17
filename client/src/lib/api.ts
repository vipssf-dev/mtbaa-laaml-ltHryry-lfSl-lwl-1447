// API client for backend communication

export interface Student {
  id: number;
  name: string;
  class: string;
  type: string;
  count: string;
  accuracy: string;
  followUp: string;
  reinforcement: string;
  teacherId: number;
}

export interface Teacher {
  id: number;
  name: string;
  sheetId: number;
  portfolio?: {
    worksheets: string;
    tests: string;
    projects: string;
    performanceTasks: string;
  };
  students?: Student[];
}

export interface Sheet {
  id: number;
  name: string;
  semester: string;
  teachers?: Teacher[];
}

export interface ReportData {
  sheets: Sheet[];
}

export interface VersionHistory {
  id: number;
  entityType: string;
  entityId: number;
  action: string;
  previousData: any;
  newData: any;
  changedBy: string;
  changedAt: string;
  description: string | null;
}

export class AuthError extends Error {
  constructor() {
    super("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً");
    this.name = "AuthError";
  }
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    localStorage.removeItem("auth_token");
    throw new AuthError();
  }
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(text || `طلب فاشل: ${response.status}`);
  }
  return response.json();
}

export async function fetchSheets(semester: string = "1"): Promise<ReportData> {
  const response = await fetch(`/api/sheets?semester=${semester}`);
  if (!response.ok) {
    throw new Error("Failed to fetch sheets");
  }
  return response.json();
}

export async function createStudent(student: Omit<Student, "id">): Promise<Student> {
  const response = await fetch("/api/students", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(student),
  });
  return handleResponse<Student>(response);
}

export async function updateStudent(id: number, student: Partial<Student>): Promise<Student> {
  const response = await fetch(`/api/students/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(student),
  });
  return handleResponse<Student>(response);
}

export async function deleteStudent(id: number): Promise<void> {
  const response = await fetch(`/api/students/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (response.status === 401) {
    localStorage.removeItem("auth_token");
    throw new AuthError();
  }
  if (!response.ok) {
    throw new Error("Failed to delete student");
  }
}

export async function fetchVersionHistory(limit: number = 50): Promise<{ versions: VersionHistory[] }> {
  const response = await fetch(`/api/versions?limit=${limit}`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error("Failed to fetch version history");
  }
  return response.json();
}

export async function fetchEntityVersionHistory(entityType: string, entityId: number): Promise<{ versions: VersionHistory[] }> {
  const response = await fetch(`/api/versions/${entityType}/${entityId}`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error("Failed to fetch entity version history");
  }
  return response.json();
}

export async function revertToVersion(versionId: number): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`/api/versions/${versionId}/revert`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  return handleResponse<{ success: boolean; message: string }>(response);
}
