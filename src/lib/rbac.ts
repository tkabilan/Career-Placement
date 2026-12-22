import type { AppRole } from './types';

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: 'Super Administrator',
  college_admin: 'College Administrator',
  department_admin: 'Department Administrator',
  department_staff: 'Department Staff',
  academic_staff: 'Academic Staff',
  sports_staff: 'Sports Staff',
  transport_staff: 'Transport Staff',
  hostel_warden: 'Hostel Warden',
  placement_staff: 'Placement Staff',
  student: 'Student',
};

const MODULE_ROLES: Record<string, AppRole[]> = {
  overview: [
    'super_admin',
    'college_admin',
    'department_admin',
    'department_staff',
    'academic_staff',
    'sports_staff',
    'transport_staff',
    'hostel_warden',
    'placement_staff',
  ],
  students: [
    'super_admin',
    'college_admin',
    'department_admin',
    'department_staff',
    'academic_staff',
    'sports_staff',
    'transport_staff',
    'hostel_warden',
    'placement_staff',
  ],
  departments: ['super_admin', 'college_admin', 'department_admin', 'department_staff', 'academic_staff'],
  academics: ['super_admin', 'college_admin', 'department_admin', 'department_staff', 'academic_staff'],
  attendance: ['super_admin', 'college_admin', 'department_admin', 'department_staff', 'academic_staff'],
  examinations: ['super_admin', 'college_admin', 'department_admin', 'academic_staff'],
  sports: ['super_admin', 'college_admin', 'sports_staff'],
  skills: ['super_admin', 'college_admin', 'department_admin', 'academic_staff', 'placement_staff'],
  transport: ['super_admin', 'college_admin', 'transport_staff'],
  hostel: ['super_admin', 'college_admin', 'hostel_warden'],
  placement: ['super_admin', 'college_admin', 'placement_staff', 'department_admin'],
  reports: ['super_admin', 'college_admin', 'department_admin', 'academic_staff', 'placement_staff'],
  announcements: ['super_admin', 'college_admin', 'department_admin', 'department_staff'],
  staff: ['super_admin', 'college_admin', 'department_admin'],
  audit_logs: ['super_admin', 'college_admin'],
  settings: [
    'super_admin',
    'college_admin',
    'department_admin',
    'department_staff',
    'academic_staff',
    'sports_staff',
    'transport_staff',
    'hostel_warden',
    'placement_staff',
  ],
};

export function hasModuleAccess(role: AppRole | null, moduleKey: string): boolean {
  if (!role) return true; // Setup/unconnected shell allows reviewing structure without data
  return Boolean(MODULE_ROLES[moduleKey]?.includes(role));
}

export function isInstitutionAdmin(role: AppRole | null): boolean {
  return role === 'super_admin' || role === 'college_admin';
}
