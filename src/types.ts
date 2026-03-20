export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'student';
  program?: string;
  isBlocked: boolean;
  createdAt: string;
}

export interface CicsDocument {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  fileName: string;
  uploadedBy: string;
  createdAt: string;
  downloadCount: number;
}

export interface DownloadLog {
  id: string;
  documentId: string;
  documentTitle: string;
  userId: string;
  userEmail: string;
  timestamp: string;
}

export interface LoginLog {
  id: string;
  userId: string;
  userEmail: string;
  timestamp: string;
}
