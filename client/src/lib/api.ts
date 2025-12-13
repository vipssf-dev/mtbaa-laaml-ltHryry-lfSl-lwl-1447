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
  teachers?: Teacher[];
}

export interface ReportData {
  sheets: Sheet[];
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchSheets(): Promise<ReportData> {
  const response = await fetch("/api/sheets", {
    headers: getAuthHeaders(),
  });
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
  
  if (!response.ok) {
    throw new Error("Failed to create student");
  }
  
  return response.json();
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
  
  if (!response.ok) {
    throw new Error("Failed to update student");
  }
  
  return response.json();
}

export async function deleteStudent(id: number): Promise<void> {
  const response = await fetch(`/api/students/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  
  if (!response.ok) {
    throw new Error("Failed to delete student");
  }
}
