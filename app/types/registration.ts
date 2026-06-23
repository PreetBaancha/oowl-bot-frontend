export interface Employee {
  id: string;
  fullName: string;
  whatsappNumber: string;
  role: string;
  department: string;
  employeeId: string;
  email: string;
  joiningDate: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Intern';
  reportingManager?: string; // id of reporting manager
  isActive: boolean;
  appRole: 'Manager' | 'Employee';
}

export interface BusinessInfo {
  businessName: string;
  businessType: string;
  country: string;
  state?: string;
  city: string;
  adminEmail: string;
  adminFullName: string;
  employeeCount: string;
}

export interface AdminCredentials {
  whatsappNumber: string;
  password?: string;
  agreedToTerms: boolean;
  agreedToPolicy: boolean;
  isVerified: boolean;
}

export interface Holiday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
}

export interface DaySchedule {
  day: string;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
}

export interface AttendanceSettings {
  enableNotifications: boolean;
  notificationRecipient: 'admin' | 'manager' | 'both';
  breakDuration: number;
  daySchedules: DaySchedule[];
  holidays: Holiday[];
  enableAutoLogout?: boolean;
  autoLogoutTime?: string;
  fullDayMinMinutes?: number;
  shortLeaveMinMinutes?: number;
  halfDayMinMinutes?: number;
}

export interface RegistrationData {
  credentials: AdminCredentials;
  businessInfo: BusinessInfo;
  employees: Employee[];
  attendanceSettings?: AttendanceSettings;
}
