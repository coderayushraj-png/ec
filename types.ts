
export type UserRole = 'STUDENT' | 'ADMIN' | 'DEPARTMENT';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
}

export enum ComplaintStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED'
}

export enum UrgencyLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export enum ComplaintCategory {
  ACADEMIC = 'Academic',
  HOSTEL = 'Hostel',
  FACULTY = 'Faculty',
  INFRASTRUCTURE = 'Infrastructure',
  OTHERS = 'Others'
}

export interface Complaint {
  id: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  urgency: UrgencyLevel;
  studentId: string;
  studentName: string;
  isAnonymous: boolean;
  assignedDept?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  timestamp: string;
}

export interface AdminActivity {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetId: string;
  details: string;
  timestamp: string;
}
