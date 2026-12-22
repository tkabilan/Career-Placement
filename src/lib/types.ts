export type AppRole =
  | 'super_admin'
  | 'college_admin'
  | 'department_admin'
  | 'department_staff'
  | 'academic_staff'
  | 'sports_staff'
  | 'transport_staff'
  | 'hostel_warden'
  | 'placement_staff'
  | 'student';

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: AppRole;
  department_id: string | null;
  avatar_url: string | null;
}

export interface ConfigStatus {
  supabaseConfigured: boolean;
  hasUrl: boolean;
  hasAnonKey: boolean;
  hasServiceRole: boolean;
  projectHost: string | null;
  databaseReachable: boolean;
  schemaReady: boolean;
  schemaNote: string | null;
  mapsConfigured: boolean;
  studentPortalUrl: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  hod_name?: string | null;
  hod_email?: string | null;
  description?: string | null;
  established_year?: number | null;
  total_semesters?: number;
  is_archived?: boolean;
  created_at?: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  department_id: string;
  degree_level: string;
  duration_years: number;
  is_archived?: boolean;
}

export interface Student {
  id: string;
  register_number: string;
  full_name: string;
  date_of_birth?: string | null;
  gender?: string | null;
  blood_group?: string | null;
  photo_url?: string | null;
  department_id: string;
  course_id?: string | null;
  admission_year: number;
  current_year: number;
  semester: number;
  section: string;
  batch?: string | null;
  admission_date?: string | null;
  status: 'Active' | 'Inactive' | 'Graduated' | 'Suspended' | 'Archived';
  college_email: string;
  personal_email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  guardian_name?: string | null;
  guardian_relationship?: string | null;
  guardian_phone?: string | null;
  guardian_email?: string | null;
  guardian_address?: string | null;
  transport_enrolled?: boolean;
  hostel_enrolled?: boolean;
  sports_enrolled?: boolean;
  skills_enrolled?: boolean;
  created_at?: string;
  updated_at?: string;
  departments?: { id: string; code: string; name: string } | null;
  courses?: { id: string; code: string; name: string } | null;
}

export interface DashboardOverview {
  stats: {
    totalStudents: number;
    activeStudents: number;
    totalDepartments: number;
    totalStaff: number;
    activeStaff: number;
    attendanceRate: number | null;
    attendanceRecordsCount: number;
    averageScore: number | null;
    passRate: number | null;
    hostelCapacity: number;
    hostelOccupied: number;
    hostelAllocations: number;
    transportRegistrations: number;
    sportsRegistrations: number;
    skillRecords: number;
    placementRecords: number;
    placedStudents: number;
  };
  charts: {
    byDepartment: { code: string; name: string; count: number }[];
    byYear: { year: string; count: number }[];
    genderDistribution: { name: string; value: number }[];
    attendanceTrend: { date: string; rate: number }[];
    moduleParticipation: { module: string; count: number }[];
  };
  recentRegistrations: {
    id: string;
    full_name: string;
    register_number: string;
    department_code: string;
    status: string;
    created_at: string;
  }[];
  announcements: {
    id: string;
    title: string;
    priority: string;
    status: string;
    published_at?: string;
    created_at: string;
  }[];
  recentActivities: {
    id: string;
    actor_email: string;
    actor_role: string;
    action: string;
    entity_type: string;
    created_at: string;
  }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLogItem {
  id: string;
  actor_id?: string | null;
  actor_email?: string | null;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
