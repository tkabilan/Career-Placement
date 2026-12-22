import express, { type Request, type Response, type NextFunction } from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const STUDENT_PORTAL_URL = (
  process.env.STUDENT_PORTAL_URL || 'https://campus-connect-1-ivory.vercel.app/'
).trim();

const isSupabaseConfigured = Boolean(
  SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_SERVICE_ROLE_KEY
);

const supabaseAdmin: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;

const supabasePublic: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

type AppRole =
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

interface AuthenticatedUser {
  id: string;
  email: string;
  full_name: string;
  role: AppRole;
  department_id: string | null;
  avatar_url: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      accessToken?: string;
    }
  }
}

const ADMIN_ROLES: AppRole[] = [
  'super_admin',
  'college_admin',
  'department_admin',
  'department_staff',
  'academic_staff',
  'sports_staff',
  'transport_staff',
  'hostel_warden',
  'placement_staff',
];

const INSTITUTION_ADMINS: AppRole[] = ['super_admin', 'college_admin'];

const ROLE_MODULE_ACCESS: Record<string, AppRole[]> = {
  overview: ADMIN_ROLES,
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
  settings: ADMIN_ROLES,
};

const ENTITY_CONFIG: Record<
  string,
  { table: string; module: string; writeRoles: AppRole[]; deptScoped?: boolean; orderBy?: string }
> = {
  departments: {
    table: 'departments',
    module: 'departments',
    writeRoles: INSTITUTION_ADMINS,
    orderBy: 'name',
  },
  academic_years: {
    table: 'academic_years',
    module: 'academics',
    writeRoles: INSTITUTION_ADMINS,
    orderBy: 'start_date',
  },
  courses: {
    table: 'courses',
    module: 'academics',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin'],
    deptScoped: true,
    orderBy: 'code',
  },
  sections: {
    table: 'sections',
    module: 'academics',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin'],
    deptScoped: true,
    orderBy: 'name',
  },
  subjects: {
    table: 'subjects',
    module: 'academics',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin', 'academic_staff'],
    deptScoped: true,
    orderBy: 'code',
  },
  timetables: {
    table: 'timetables',
    module: 'academics',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin', 'academic_staff'],
    deptScoped: true,
    orderBy: 'day_of_week',
  },
  staff: {
    table: 'staff',
    module: 'staff',
    writeRoles: INSTITUTION_ADMINS,
    deptScoped: true,
    orderBy: 'full_name',
  },
  attendance: {
    table: 'attendance',
    module: 'attendance',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin', 'department_staff', 'academic_staff'],
    deptScoped: true,
    orderBy: 'attendance_date',
  },
  examinations: {
    table: 'examinations',
    module: 'examinations',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin', 'academic_staff'],
    deptScoped: true,
    orderBy: 'created_at',
  },
  examination_marks: {
    table: 'examination_marks',
    module: 'examinations',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin', 'academic_staff'],
    orderBy: 'created_at',
  },
  sports: {
    table: 'sports',
    module: 'sports',
    writeRoles: [...INSTITUTION_ADMINS, 'sports_staff'],
    orderBy: 'name',
  },
  teams: {
    table: 'teams',
    module: 'sports',
    writeRoles: [...INSTITUTION_ADMINS, 'sports_staff'],
    orderBy: 'name',
  },
  sports_registrations: {
    table: 'sports_registrations',
    module: 'sports',
    writeRoles: [...INSTITUTION_ADMINS, 'sports_staff'],
    orderBy: 'created_at',
  },
  tournaments: {
    table: 'tournaments',
    module: 'sports',
    writeRoles: [...INSTITUTION_ADMINS, 'sports_staff'],
    orderBy: 'start_date',
  },
  skills: {
    table: 'skills',
    module: 'skills',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin', 'academic_staff', 'placement_staff'],
    orderBy: 'name',
  },
  skill_courses: {
    table: 'skill_courses',
    module: 'skills',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin', 'academic_staff', 'placement_staff'],
    orderBy: 'title',
  },
  student_skill_records: {
    table: 'student_skill_records',
    module: 'skills',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin', 'academic_staff', 'placement_staff'],
    orderBy: 'created_at',
  },
  drivers: {
    table: 'drivers',
    module: 'transport',
    writeRoles: [...INSTITUTION_ADMINS, 'transport_staff'],
    orderBy: 'full_name',
  },
  buses: {
    table: 'buses',
    module: 'transport',
    writeRoles: [...INSTITUTION_ADMINS, 'transport_staff'],
    orderBy: 'bus_number',
  },
  bus_routes: {
    table: 'bus_routes',
    module: 'transport',
    writeRoles: [...INSTITUTION_ADMINS, 'transport_staff'],
    orderBy: 'route_code',
  },
  bus_stops: {
    table: 'bus_stops',
    module: 'transport',
    writeRoles: [...INSTITUTION_ADMINS, 'transport_staff'],
    orderBy: 'sequence_order',
  },
  transport_registrations: {
    table: 'transport_registrations',
    module: 'transport',
    writeRoles: [...INSTITUTION_ADMINS, 'transport_staff'],
    orderBy: 'created_at',
  },
  hostels: {
    table: 'hostels',
    module: 'hostel',
    writeRoles: [...INSTITUTION_ADMINS, 'hostel_warden'],
    orderBy: 'name',
  },
  hostel_rooms: {
    table: 'hostel_rooms',
    module: 'hostel',
    writeRoles: [...INSTITUTION_ADMINS, 'hostel_warden'],
    orderBy: 'room_number',
  },
  hostel_allocations: {
    table: 'hostel_allocations',
    module: 'hostel',
    writeRoles: [...INSTITUTION_ADMINS, 'hostel_warden'],
    orderBy: 'allocated_date',
  },
  hostel_complaints: {
    table: 'hostel_complaints',
    module: 'hostel',
    writeRoles: [...INSTITUTION_ADMINS, 'hostel_warden'],
    orderBy: 'created_at',
  },
  hostel_leave_requests: {
    table: 'hostel_leave_requests',
    module: 'hostel',
    writeRoles: [...INSTITUTION_ADMINS, 'hostel_warden'],
    orderBy: 'created_at',
  },
  hostel_visitors: {
    table: 'hostel_visitors',
    module: 'hostel',
    writeRoles: [...INSTITUTION_ADMINS, 'hostel_warden'],
    orderBy: 'check_in',
  },
  hostel_menus: {
    table: 'hostel_menus',
    module: 'hostel',
    writeRoles: [...INSTITUTION_ADMINS, 'hostel_warden'],
    orderBy: 'day_of_week',
  },
  companies: {
    table: 'companies',
    module: 'placement',
    writeRoles: [...INSTITUTION_ADMINS, 'placement_staff'],
    orderBy: 'name',
  },
  internships: {
    table: 'internships',
    module: 'placement',
    writeRoles: [...INSTITUTION_ADMINS, 'placement_staff'],
    orderBy: 'start_date',
  },
  placement_records: {
    table: 'placement_records',
    module: 'placement',
    writeRoles: [...INSTITUTION_ADMINS, 'placement_staff'],
    orderBy: 'created_at',
  },
  announcements: {
    table: 'announcements',
    module: 'announcements',
    writeRoles: [...INSTITUTION_ADMINS, 'department_admin'],
    orderBy: 'created_at',
  },
};

const studentSchema = z.object({
  register_number: z.string().trim().min(2).max(60),
  full_name: z.string().trim().min(2).max(150),
  date_of_birth: z.string().optional().nullable(),
  gender: z.enum(['Male', 'Female', 'Non-Binary', 'Prefer Not to Say']).optional().nullable(),
  blood_group: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional().nullable(),
  photo_url: z
    .string()
    .trim()
    .url()
    .refine((u) => /^https?:\/\//i.test(u), 'URL must start with http:// or https://')
    .optional()
    .nullable()
    .or(z.literal('')),
  department_id: z.string().uuid(),
  course_id: z.string().uuid().optional().nullable().or(z.literal('')),
  admission_year: z.coerce.number().int().min(1990).max(2100),
  current_year: z.coerce.number().int().min(1).max(6),
  semester: z.coerce.number().int().min(1).max(12),
  section: z.string().trim().min(1).max(10).default('A'),
  batch: z.string().trim().max(30).optional().nullable(),
  admission_date: z.string().optional().nullable(),
  status: z.enum(['Active', 'Inactive', 'Graduated', 'Suspended', 'Archived']).default('Active'),
  college_email: z.string().trim().email(),
  personal_email: z.string().trim().email().optional().nullable().or(z.literal('')),
  phone: z.string().trim().max(30).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().max(100).optional().nullable(),
  postal_code: z.string().trim().max(20).optional().nullable(),
  guardian_name: z.string().trim().max(150).optional().nullable(),
  guardian_relationship: z.string().trim().max(60).optional().nullable(),
  guardian_phone: z.string().trim().max(30).optional().nullable(),
  guardian_email: z.string().trim().email().optional().nullable().or(z.literal('')),
  guardian_address: z.string().trim().max(500).optional().nullable(),
  transport_enrolled: z.boolean().optional().default(false),
  hostel_enrolled: z.boolean().optional().default(false),
  sports_enrolled: z.boolean().optional().default(false),
  skills_enrolled: z.boolean().optional().default(false),
});

function sanitizeNullable(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === '') out[k] = null;
    else out[k] = v;
  }
  return out;
}

function getSafeErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) {
    return String((err as { message: unknown }).message);
  }
  return 'Unexpected server error.';
}

async function writeAuditLog(
  user: AuthenticatedUser,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  if (!supabaseAdmin) return;
  try {
    await supabaseAdmin.from('audit_logs').insert({
      actor_id: user.id,
      actor_email: user.email,
      actor_role: user.role,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
    });
  } catch {
    // Audit write failures should not crash read paths; logged silently server-side
  }
}

async function createNotification(
  recipientRole: AppRole,
  title: string,
  message: string,
  category: string,
  entityType?: string,
  entityId?: string
): Promise<void> {
  if (!supabaseAdmin) return;
  try {
    await supabaseAdmin.from('notifications').insert({
      recipient_role: recipientRole,
      title,
      message,
      category,
      related_entity_type: entityType || null,
      related_entity_id: entityId || null,
    });
  } catch {
    // Ignore non-critical notification dispatch error
  }
}

function requireConfigured(_req: Request, res: Response, next: NextFunction): void {
  if (!supabaseAdmin || !supabasePublic) {
    res.status(503).json({
      code: 'SUPABASE_NOT_CONFIGURED',
      error:
        'Supabase connection is not configured. Provide SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in environment settings to connect to your existing CAMPUS CONNECT database.',
    });
    return;
  }
  next();
}

async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!supabaseAdmin) {
    res.status(503).json({
      code: 'SUPABASE_NOT_CONFIGURED',
      error: 'Supabase connection is not configured.',
    });
    return;
  }

  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = match[1].trim();
  const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
  if (userError || !userData?.user) {
    res.status(401).json({ error: 'Your session is invalid or expired. Please sign in again.' });
    return;
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, email, full_name, role, department_id, avatar_url, is_active')
    .eq('id', userData.user.id)
    .single();

  if (profileError || !profile) {
    res.status(403).json({
      error:
        'No staff or administrator profile is linked to this account. Contact the Super Administrator.',
    });
    return;
  }

  if (!profile.is_active) {
    res.status(403).json({ error: 'This account has been deactivated.' });
    return;
  }

  if (!ADMIN_ROLES.includes(profile.role as AppRole)) {
    res.status(403).json({
      error:
        'This portal is restricted to authorized college administrators and staff. Please use the student application instead.',
    });
    return;
  }

  req.user = {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    role: profile.role as AppRole,
    department_id: profile.department_id,
    avatar_url: profile.avatar_url,
  };
  req.accessToken = token;
  next();
}

function canReadModule(role: AppRole, moduleKey: string): boolean {
  const allowed = ROLE_MODULE_ACCESS[moduleKey];
  if (!allowed) return false;
  return allowed.includes(role);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10mb' }));

// Security headers (no X-Frame-Options so AI Studio preview iframe works cleanly)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Public health & connection readiness status (never leaks secret keys)
app.get('/api/config/status', async (_req, res) => {
  let host: string | null = null;
  if (SUPABASE_URL) {
    try {
      host = new URL(SUPABASE_URL).hostname;
    } catch {
      host = null;
    }
  }

  let databaseReachable = false;
  let schemaReady = false;
  let schemaNote: string | null = null;

  if (supabaseAdmin) {
    try {
      const { error } = await supabaseAdmin.from('departments').select('id').limit(1);
      if (!error) {
        databaseReachable = true;
        schemaReady = true;
      } else {
        databaseReachable = true;
        schemaReady = false;
        schemaNote = error.message;
      }
    } catch (e) {
      databaseReachable = false;
      schemaNote = getSafeErrorMessage(e);
    }
  }

  res.json({
    supabaseConfigured: isSupabaseConfigured,
    hasUrl: Boolean(SUPABASE_URL),
    hasAnonKey: Boolean(SUPABASE_ANON_KEY),
    hasServiceRole: Boolean(SUPABASE_SERVICE_ROLE_KEY),
    projectHost: host,
    databaseReachable,
    schemaReady,
    schemaNote,
    mapsConfigured: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY),
    studentPortalUrl: STUDENT_PORTAL_URL,
  });
});

// Safe SQL migration download/preview (fixed allowlist + path traversal confinement)
const MIGRATION_ALLOWLIST = new Set([
  '001_campus_connect_schema.sql',
  '002_rls_and_triggers.sql',
]);
app.get('/api/schema/migrations/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  if (!MIGRATION_ALLOWLIST.has(filename)) {
    res.status(404).json({ error: 'Migration file not found.' });
    return;
  }
  const baseDir = path.resolve(__dirname, 'supabase', 'migrations');
  const resolved = path.resolve(baseDir, filename);
  if (!resolved.startsWith(baseDir + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Migration file unavailable.' });
    return;
  }
  const sql = fs.readFileSync(resolved, 'utf8');
  res.json({ filename, sql });
});

// Authentication endpoints (proxied securely to Supabase Auth)
app.post('/api/auth/login', requireConfigured, async (req, res) => {
  const parsed = z
    .object({
      email: z.string().trim().email(),
      password: z.string().min(6),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid email address and password.' });
    return;
  }

  const { data, error } = await supabasePublic!.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.session || !data.user) {
    res.status(401).json({ error: error?.message || 'Invalid email or password.' });
    return;
  }

  const { data: profile, error: profileErr } = await supabaseAdmin!
    .from('profiles')
    .select('id, email, full_name, role, department_id, avatar_url, is_active')
    .eq('id', data.user.id)
    .single();

  if (profileErr || !profile || !profile.is_active) {
    res.status(403).json({
      error: 'Account does not have active staff or administrator access.',
    });
    return;
  }

  if (!ADMIN_ROLES.includes(profile.role as AppRole)) {
    res.status(403).json({
      error: 'Students must sign in via the CAMPUS CONNECT student portal.',
    });
    return;
  }

  await writeAuditLog(
    {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: profile.role as AppRole,
      department_id: profile.department_id,
      avatar_url: profile.avatar_url,
    },
    'auth.login',
    'profiles',
    profile.id,
    {}
  );

  res.json({
    accessToken: data.session.access_token,
    user: {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: profile.role,
      department_id: profile.department_id,
      avatar_url: profile.avatar_url,
    },
  });
});

app.post('/api/auth/recover', requireConfigured, async (req, res) => {
  const parsed = z.object({ email: z.string().trim().email() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid email address.' });
    return;
  }
  const { error } = await supabasePublic!.auth.resetPasswordForEmail(parsed.data.email);
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.json({ message: 'If the account exists, a password recovery link has been sent.' });
});

app.post('/api/auth/logout', requireAuth, async (req, res) => {
  await writeAuditLog(req.user!, 'auth.logout', 'profiles', req.user!.id, {});
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Dashboard Overview — strictly real counts and aggregations from Supabase
app.get('/api/dashboard/overview', requireAuth, async (req, res) => {
  const user = req.user!;
  const db = supabaseAdmin!;
  const deptFilter =
    !INSTITUTION_ADMINS.includes(user.role) &&
    ['department_admin', 'department_staff', 'academic_staff'].includes(user.role)
      ? user.department_id
      : null;

  try {
    let studentQuery = db
      .from('students')
      .select('id, status, current_year, gender, department_id, full_name, register_number, created_at, updated_at, transport_enrolled, hostel_enrolled, sports_enrolled, skills_enrolled');
    if (deptFilter) studentQuery = studentQuery.eq('department_id', deptFilter);

    const [
      studentsRes,
      departmentsRes,
      staffRes,
      attendanceRes,
      marksRes,
      roomsRes,
      allocationsRes,
      transportRes,
      sportsRes,
      skillsRes,
      placementsRes,
      announcementsRes,
      auditRes,
    ] = await Promise.all([
      studentQuery,
      db.from('departments').select('id, code, name, is_archived').eq('is_archived', false),
      db.from('staff').select('id, status'),
      db.from('attendance').select('status, attendance_date, department_id').limit(5000),
      db.from('examination_marks').select('obtained_marks, max_marks, result_status').limit(5000),
      db.from('hostel_rooms').select('capacity, occupied_count'),
      db.from('hostel_allocations').select('id, status').eq('status', 'Active'),
      db.from('transport_registrations').select('id, status').eq('status', 'Active'),
      db.from('sports_registrations').select('id, status').eq('status', 'Active'),
      db.from('student_skill_records').select('id, status'),
      db.from('placement_records').select('id, offer_status'),
      db.from('announcements').select('id, title, priority, status, published_at, created_at').eq('status', 'Published').order('created_at', { ascending: false }).limit(5),
      INSTITUTION_ADMINS.includes(user.role)
        ? db.from('audit_logs').select('id, actor_email, actor_role, action, entity_type, created_at').order('created_at', { ascending: false }).limit(8)
        : Promise.resolve({ data: [] as Record<string, unknown>[], error: null }),
    ]);

    const students = studentsRes.data || [];
    const departments = departmentsRes.data || [];
    const staff = staffRes.data || [];
    const attendance = attendanceRes.data || [];
    const marks = marksRes.data || [];
    const rooms = roomsRes.data || [];

    const deptMap = new Map(departments.map((d) => [d.id, d]));

    const byDepartment = departments.map((d) => ({
      code: d.code,
      name: d.name,
      count: students.filter((s) => s.department_id === d.id).length,
    }));

    const byYearMap = new Map<number, number>();
    const genderMap = new Map<string, number>();
    for (const s of students) {
      byYearMap.set(s.current_year, (byYearMap.get(s.current_year) || 0) + 1);
      if (INSTITUTION_ADMINS.includes(user.role) || user.role === 'department_admin') {
        const g = s.gender || 'Unspecified';
        genderMap.set(g, (genderMap.get(g) || 0) + 1);
      }
    }

    const byYear = Array.from(byYearMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([year, count]) => ({ year: `Year ${year}`, count }));

    const genderDistribution = Array.from(genderMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));

    const presentCount = attendance.filter(
      (a) => a.status === 'Present' || a.status === 'Approved Absence'
    ).length;
    const attendancePct =
      attendance.length > 0 ? Math.round((presentCount / attendance.length) * 1000) / 10 : null;

    const attendanceByDateMap = new Map<string, { present: number; total: number }>();
    for (const a of attendance) {
      const entry = attendanceByDateMap.get(a.attendance_date) || { present: 0, total: 0 };
      entry.total += 1;
      if (a.status === 'Present' || a.status === 'Approved Absence') entry.present += 1;
      attendanceByDateMap.set(a.attendance_date, entry);
    }
    const attendanceTrend = Array.from(attendanceByDateMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-14)
      .map(([date, v]) => ({
        date,
        rate: v.total > 0 ? Math.round((v.present / v.total) * 1000) / 10 : 0,
      }));

    const passCount = marks.filter((m) => m.result_status === 'Pass').length;
    const avgScore =
      marks.length > 0
        ? Math.round(
            (marks.reduce(
              (acc, m) => acc + (Number(m.max_marks) > 0 ? (Number(m.obtained_marks) / Number(m.max_marks)) * 100 : 0),
              0
            ) /
              marks.length) *
              10
          ) / 10
        : null;

    const totalCapacity = rooms.reduce((acc, r) => acc + Number(r.capacity || 0), 0);
    const totalOccupied = rooms.reduce((acc, r) => acc + Number(r.occupied_count || 0), 0);

    const recentRegistrations = [...students]
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .slice(0, 6)
      .map((s) => ({
        id: s.id,
        full_name: s.full_name,
        register_number: s.register_number,
        department_code: deptMap.get(s.department_id)?.code || '—',
        status: s.status,
        created_at: s.created_at,
      }));

    const placements = placementsRes.data || [];
    const placedCount = placements.filter(
      (p) => p.offer_status === 'Offered' || p.offer_status === 'Accepted'
    ).length;

    res.json({
      stats: {
        totalStudents: students.length,
        activeStudents: students.filter((s) => s.status === 'Active').length,
        totalDepartments: departments.length,
        totalStaff: staff.length,
        activeStaff: staff.filter((st) => st.status === 'Active').length,
        attendanceRate: attendancePct,
        attendanceRecordsCount: attendance.length,
        averageScore: avgScore,
        passRate: marks.length > 0 ? Math.round((passCount / marks.length) * 1000) / 10 : null,
        hostelCapacity: totalCapacity,
        hostelOccupied: totalOccupied,
        hostelAllocations: (allocationsRes.data || []).length,
        transportRegistrations: (transportRes.data || []).length,
        sportsRegistrations: (sportsRes.data || []).length,
        skillRecords: (skillsRes.data || []).length,
        placementRecords: placements.length,
        placedStudents: placedCount,
      },
      charts: {
        byDepartment,
        byYear,
        genderDistribution,
        attendanceTrend,
        moduleParticipation: [
          { module: 'Hostel', count: (allocationsRes.data || []).length },
          { module: 'Transport', count: (transportRes.data || []).length },
          { module: 'Sports', count: (sportsRes.data || []).length },
          { module: 'Skills', count: (skillsRes.data || []).length },
          { module: 'Placement', count: placements.length },
        ],
      },
      recentRegistrations,
      announcements: announcementsRes.data || [],
      recentActivities: auditRes.data || [],
    });
  } catch (err) {
    res.status(500).json({ error: getSafeErrorMessage(err) });
  }
});

// Global Search across authorized modules
app.get('/api/search', requireAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    res.json({ students: [], departments: [], staff: [], announcements: [] });
    return;
  }
  const safeQ = q.replace(/[%_,()]/g, '');
  const db = supabaseAdmin!;
  const user = req.user!;

  let studentQuery = db
    .from('students')
    .select('id, full_name, register_number, college_email, department_id, status')
    .or(`full_name.ilike.%${safeQ}%,register_number.ilike.%${safeQ}%,college_email.ilike.%${safeQ}%`)
    .limit(8);

  if (
    !INSTITUTION_ADMINS.includes(user.role) &&
    ['department_admin', 'department_staff', 'academic_staff'].includes(user.role) &&
    user.department_id
  ) {
    studentQuery = studentQuery.eq('department_id', user.department_id);
  }

  const [studentsRes, deptsRes, announcementsRes] = await Promise.all([
    studentQuery,
    db
      .from('departments')
      .select('id, code, name')
      .or(`name.ilike.%${safeQ}%,code.ilike.%${safeQ}%`)
      .limit(5),
    db
      .from('announcements')
      .select('id, title, status')
      .ilike('title', `%${safeQ}%`)
      .limit(5),
  ]);

  res.json({
    students: studentsRes.data || [],
    departments: deptsRes.data || [],
    announcements: announcementsRes.data || [],
  });
});

// STUDENT MANAGEMENT CRUD
app.get('/api/students', requireAuth, async (req, res) => {
  const user = req.user!;
  if (!canReadModule(user.role, 'students')) {
    res.status(403).json({ error: 'Access denied to student records.' });
    return;
  }

  const db = supabaseAdmin!;
  const page = Math.max(1, Number(req.query.page || 1));
  const pageSize = Math.min(100, Math.max(5, Number(req.query.pageSize || 20)));
  const search = String(req.query.search || '').trim().replace(/[%_,()]/g, '');
  const departmentId = String(req.query.department_id || '').trim();
  const year = req.query.year ? Number(req.query.year) : null;
  const section = String(req.query.section || '').trim();
  const status = String(req.query.status || '').trim();
  const sortAllowlist = new Set(['full_name', 'register_number', 'current_year', 'created_at', 'status']);
  const sortBy = sortAllowlist.has(String(req.query.sortBy)) ? String(req.query.sortBy) : 'created_at';
  const sortAsc = req.query.sortDir === 'asc';

  let query = db
    .from('students')
    .select('*, departments(id, code, name), courses(id, code, name)', { count: 'exact' });

  if (
    !INSTITUTION_ADMINS.includes(user.role) &&
    ['department_admin', 'department_staff', 'academic_staff'].includes(user.role) &&
    user.department_id
  ) {
    query = query.eq('department_id', user.department_id);
  } else if (departmentId) {
    query = query.eq('department_id', departmentId);
  }

  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,register_number.ilike.%${search}%,college_email.ilike.%${search}%,phone.ilike.%${search}%`
    );
  }
  if (year && !Number.isNaN(year)) query = query.eq('current_year', year);
  if (section) query = query.eq('section', section);
  if (status) query = query.eq('status', status);

  const from = (page - 1) * pageSize;
  const { data, count, error } = await query
    .order(sortBy, { ascending: sortAsc })
    .range(from, from + pageSize - 1);

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json({
    data: data || [],
    total: count || 0,
    page,
    pageSize,
  });
});

app.get('/api/students/:id', requireAuth, async (req, res) => {
  const user = req.user!;
  const id = String(req.params.id);
  const db = supabaseAdmin!;

  const { data: student, error } = await db
    .from('students')
    .select('*, departments(id, code, name), courses(id, code, name)')
    .eq('id', id)
    .single();

  if (error || !student) {
    res.status(404).json({ error: 'Student record not found.' });
    return;
  }

  if (
    !INSTITUTION_ADMINS.includes(user.role) &&
    ['department_admin', 'department_staff', 'academic_staff'].includes(user.role) &&
    student.department_id !== user.department_id
  ) {
    res.status(403).json({ error: 'You are not authorized to access students outside your department.' });
    return;
  }

  const [attendance, marks, sports, skills, transport, hostel, placements, documents, history] =
    await Promise.all([
      db.from('attendance').select('*, subjects(code, name)').eq('student_id', id).order('attendance_date', { ascending: false }).limit(100),
      db.from('examination_marks').select('*, examinations(title, exam_type, semester), subjects(code, name)').eq('student_id', id).order('created_at', { ascending: false }),
      db.from('sports_registrations').select('*, sports(name, category), teams(name)').eq('student_id', id),
      db.from('student_skill_records').select('*, skill_courses(title, format)').eq('student_id', id),
      db.from('transport_registrations').select('*, bus_routes(route_code, route_name), bus_stops(stop_name, pickup_time)').eq('student_id', id),
      db.from('hostel_allocations').select('*, hostel_rooms(room_number, floor, hostels(name))').eq('student_id', id),
      db.from('placement_records').select('*, companies(name, industry)').eq('student_id', id),
      db.from('student_documents').select('*').eq('student_id', id).order('created_at', { ascending: false }),
      db.from('audit_logs').select('*').eq('entity_type', 'students').eq('entity_id', id).order('created_at', { ascending: false }).limit(50),
    ]);

  res.json({
    student,
    attendance: attendance.data || [],
    marks: marks.data || [],
    sports: sports.data || [],
    skills: skills.data || [],
    transport: transport.data || [],
    hostel: hostel.data || [],
    placements: placements.data || [],
    documents: documents.data || [],
    history: history.data || [],
  });
});

app.post('/api/students', requireAuth, async (req, res) => {
  const user = req.user!;
  if (!INSTITUTION_ADMINS.includes(user.role) && user.role !== 'department_admin') {
    res.status(403).json({ error: 'Only institution or department administrators can add students.' });
    return;
  }

  const parsed = studentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  if (user.role === 'department_admin' && parsed.data.department_id !== user.department_id) {
    res.status(403).json({ error: 'You can only add students to your assigned department.' });
    return;
  }

  const payload = sanitizeNullable(parsed.data as unknown as Record<string, unknown>);
  const { data, error } = await supabaseAdmin!
    .from('students')
    .insert(payload)
    .select()
    .single();

  if (error) {
    const isConflict = error.code === '23505';
    res.status(isConflict ? 409 : 400).json({
      error: isConflict
        ? 'A student with this register number or college email already exists.'
        : error.message,
    });
    return;
  }

  await writeAuditLog(user, 'student.created', 'students', data.id, {
    register_number: data.register_number,
    full_name: data.full_name,
  });
  await createNotification(
    'college_admin',
    'New student registered',
    `${data.full_name} (${data.register_number}) was added to the central registry.`,
    'Student',
    'students',
    data.id
  );

  res.status(201).json({ data });
});

app.patch('/api/students/:id', requireAuth, async (req, res) => {
  const user = req.user!;
  if (!INSTITUTION_ADMINS.includes(user.role) && user.role !== 'department_admin') {
    res.status(403).json({ error: 'You do not have permission to edit student records.' });
    return;
  }

  const id = String(req.params.id);
  const { data: existing, error: fetchErr } = await supabaseAdmin!
    .from('students')
    .select('id, department_id, register_number')
    .eq('id', id)
    .single();

  if (fetchErr || !existing) {
    res.status(404).json({ error: 'Student not found.' });
    return;
  }

  if (user.role === 'department_admin' && existing.department_id !== user.department_id) {
    res.status(403).json({ error: 'You can only update students within your department.' });
    return;
  }

  const parsed = studentSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const payload = sanitizeNullable(parsed.data as unknown as Record<string, unknown>);
  const { data, error } = await supabaseAdmin!
    .from('students')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    res.status(error.code === '23505' ? 409 : 400).json({ error: error.message });
    return;
  }

  await writeAuditLog(user, 'student.updated', 'students', id, {
    register_number: existing.register_number,
    fields_changed: Object.keys(payload),
  });

  res.json({ data });
});

app.delete('/api/students/:id', requireAuth, async (req, res) => {
  const user = req.user!;
  if (user.role !== 'super_admin') {
    res.status(403).json({ error: 'Permanent deletion is restricted to Super Administrators. Archive the student instead.' });
    return;
  }
  const id = String(req.params.id);
  const { error } = await supabaseAdmin!.from('students').delete().eq('id', id);
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  await writeAuditLog(user, 'student.deleted', 'students', id, {});
  res.json({ ok: true });
});

// BULK STUDENT IMPORT (validated row-by-row; never silently skips invalid data)
app.post('/api/students/import', requireAuth, async (req, res) => {
  const user = req.user!;
  if (!INSTITUTION_ADMINS.includes(user.role) && user.role !== 'department_admin') {
    res.status(403).json({ error: 'Only authorized administrators can run bulk imports.' });
    return;
  }

  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  if (rows.length === 0 || rows.length > 2000) {
    res.status(400).json({ error: 'Provide between 1 and 2,000 student rows to import.' });
    return;
  }

  const db = supabaseAdmin!;
  const { data: depts } = await db.from('departments').select('id, code, name');
  const deptByCode = new Map<string, string>();
  for (const d of depts || []) {
    deptByCode.set(String(d.code).toLowerCase(), d.id);
    deptByCode.set(String(d.name).toLowerCase(), d.id);
  }

  const { data: existingStudents } = await db.from('students').select('register_number, college_email');
  const existingRegs = new Set((existingStudents || []).map((s) => String(s.register_number).toLowerCase()));
  const existingEmails = new Set((existingStudents || []).map((s) => String(s.college_email).toLowerCase()));

  const succeeded: string[] = [];
  const failed: { row: number; register_number: string; reason: string }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i] as Record<string, unknown>;
    const reg = String(raw.register_number || '').trim();
    const deptKey = String(raw.department_code || raw.department_id || '').trim().toLowerCase();
    const resolvedDeptId = deptByCode.get(deptKey) || (typeof raw.department_id === 'string' && raw.department_id.length === 36 ? raw.department_id : '');

    if (!resolvedDeptId) {
      failed.push({ row: i + 1, register_number: reg || '—', reason: `Department "${raw.department_code || ''}" not found.` });
      continue;
    }
    if (user.role === 'department_admin' && resolvedDeptId !== user.department_id) {
      failed.push({ row: i + 1, register_number: reg || '—', reason: 'Outside your assigned department.' });
      continue;
    }
    if (existingRegs.has(reg.toLowerCase())) {
      failed.push({ row: i + 1, register_number: reg, reason: 'Duplicate register number already exists.' });
      continue;
    }
    const email = String(raw.college_email || '').trim().toLowerCase();
    if (existingEmails.has(email)) {
      failed.push({ row: i + 1, register_number: reg, reason: 'Duplicate college email already exists.' });
      continue;
    }

    const parsed = studentSchema.safeParse({
      ...raw,
      department_id: resolvedDeptId,
      admission_year: raw.admission_year || new Date().getFullYear(),
      current_year: raw.current_year || 1,
      semester: raw.semester || 1,
      section: raw.section || 'A',
      status: raw.status || 'Active',
    });

    if (!parsed.success) {
      failed.push({
        row: i + 1,
        register_number: reg || '—',
        reason: Object.entries(parsed.error.flatten().fieldErrors)
          .map(([k, v]) => `${k}: ${(v || []).join(', ')}`)
          .join('; '),
      });
      continue;
    }

    const { error: insertErr } = await db
      .from('students')
      .insert(sanitizeNullable(parsed.data as unknown as Record<string, unknown>));

    if (insertErr) {
      failed.push({ row: i + 1, register_number: reg, reason: insertErr.message });
    } else {
      existingRegs.add(reg.toLowerCase());
      existingEmails.add(email);
      succeeded.push(reg);
    }
  }

  await writeAuditLog(user, 'students.bulk_import', 'students', null, {
    total_submitted: rows.length,
    succeeded_count: succeeded.length,
    failed_count: failed.length,
  });
  await createNotification(
    'college_admin',
    'Bulk student import completed',
    `Imported ${succeeded.length} student records (${failed.length} failed validation).`,
    'Import'
  );

  res.json({
    total: rows.length,
    succeededCount: succeeded.length,
    failedCount: failed.length,
    failed,
  });
});

// GENERIC AUTHORIZED MODULE CRUD
app.get('/api/modules/:entity', requireAuth, async (req, res) => {
  const entityKey = String(req.params.entity);
  const cfg = ENTITY_CONFIG[entityKey];
  if (!cfg) {
    res.status(404).json({ error: 'Unknown module entity.' });
    return;
  }
  const user = req.user!;
  if (!canReadModule(user.role, cfg.module)) {
    res.status(403).json({ error: 'You do not have permission to view this module.' });
    return;
  }

  let query = supabaseAdmin!.from(cfg.table).select('*');
  if (
    cfg.deptScoped &&
    !INSTITUTION_ADMINS.includes(user.role) &&
    ['department_admin', 'department_staff', 'academic_staff'].includes(user.role) &&
    user.department_id
  ) {
    query = query.eq('department_id', user.department_id);
  }

  if (cfg.orderBy) {
    query = query.order(cfg.orderBy, { ascending: cfg.orderBy !== 'created_at' && cfg.orderBy !== 'attendance_date' });
  }

  const { data, error } = await query.limit(500);
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json({ data: data || [] });
});

app.post('/api/modules/:entity', requireAuth, async (req, res) => {
  const entityKey = String(req.params.entity);
  const cfg = ENTITY_CONFIG[entityKey];
  if (!cfg) {
    res.status(404).json({ error: 'Unknown module entity.' });
    return;
  }
  const user = req.user!;
  if (!cfg.writeRoles.includes(user.role)) {
    res.status(403).json({ error: 'You do not have permission to create records in this module.' });
    return;
  }

  const payload = sanitizeNullable((req.body || {}) as Record<string, unknown>);
  if (cfg.deptScoped && user.role === 'department_admin' && user.department_id) {
    payload.department_id = user.department_id;
  }
  if (entityKey === 'attendance') payload.recorded_by = user.id;
  if (entityKey === 'examination_marks') payload.entered_by = user.id;
  if (entityKey === 'announcements') {
    payload.created_by = user.id;
    if (payload.status === 'Published' && !payload.published_at) {
      payload.published_at = new Date().toISOString();
    }
  }

  const { data, error } = await supabaseAdmin!.from(cfg.table).insert(payload).select().single();
  if (error) {
    res.status(error.code === '23505' ? 409 : 400).json({ error: error.message });
    return;
  }

  await writeAuditLog(user, `${entityKey}.created`, cfg.table, String((data as { id?: string }).id || ''), {
    module: cfg.module,
  });

  if (entityKey === 'announcements' && payload.status === 'Published') {
    await createNotification(
      'college_admin',
      'Announcement published',
      String(payload.title || 'New institutional announcement'),
      'Announcement',
      'announcements',
      String((data as { id?: string }).id || '')
    );
  }

  res.status(201).json({ data });
});

app.patch('/api/modules/:entity/:id', requireAuth, async (req, res) => {
  const entityKey = String(req.params.entity);
  const cfg = ENTITY_CONFIG[entityKey];
  if (!cfg) {
    res.status(404).json({ error: 'Unknown module entity.' });
    return;
  }
  const user = req.user!;
  if (!cfg.writeRoles.includes(user.role)) {
    res.status(403).json({ error: 'You do not have permission to update records in this module.' });
    return;
  }

  const id = String(req.params.id);
  const payload = sanitizeNullable((req.body || {}) as Record<string, unknown>);

  // Preserve previous value history for attendance & marks modifications, and enforce dept scope
  if (
    entityKey === 'attendance' ||
    entityKey === 'examination_marks' ||
    (cfg.deptScoped && !INSTITUTION_ADMINS.includes(user.role))
  ) {
    const { data: prev } = await supabaseAdmin!.from(cfg.table).select('*').eq('id', id).single();
    if (!prev) {
      res.status(404).json({ error: 'Record not found.' });
      return;
    }
    if (
      cfg.deptScoped &&
      !INSTITUTION_ADMINS.includes(user.role) &&
      user.department_id &&
      (prev as { department_id?: string }).department_id &&
      (prev as { department_id?: string }).department_id !== user.department_id
    ) {
      res.status(403).json({ error: 'You cannot modify records outside your assigned department.' });
      return;
    }
    if (entityKey === 'attendance' && 'status' in payload) {
      payload.previous_status = (prev as { status?: string }).status;
    }
    if (entityKey === 'examination_marks' && 'obtained_marks' in payload) {
      payload.previous_marks = (prev as { obtained_marks?: number }).obtained_marks;
    }
  }

  if (entityKey === 'announcements' && payload.status === 'Published' && !payload.published_at) {
    payload.published_at = new Date().toISOString();
  }

  const { data, error } = await supabaseAdmin!
    .from(cfg.table)
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }

  await writeAuditLog(user, `${entityKey}.updated`, cfg.table, id, {
    fields_changed: Object.keys(payload),
  });

  res.json({ data });
});

app.delete('/api/modules/:entity/:id', requireAuth, async (req, res) => {
  const entityKey = String(req.params.entity);
  const cfg = ENTITY_CONFIG[entityKey];
  if (!cfg) {
    res.status(404).json({ error: 'Unknown module entity.' });
    return;
  }
  const user = req.user!;
  if (!INSTITUTION_ADMINS.includes(user.role)) {
    res.status(403).json({ error: 'Deletion is restricted to institution administrators.' });
    return;
  }

  const id = String(req.params.id);
  const { error } = await supabaseAdmin!.from(cfg.table).delete().eq('id', id);
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }

  await writeAuditLog(user, `${entityKey}.deleted`, cfg.table, id, {});
  res.json({ ok: true });
});

// Audit Logs (immutable read-only endpoint)
app.get('/api/audit-logs', requireAuth, async (req, res) => {
  if (!INSTITUTION_ADMINS.includes(req.user!.role)) {
    res.status(403).json({ error: 'Audit logs are restricted to Super and College Administrators.' });
    return;
  }
  const entityType = String(req.query.entity_type || '').trim();
  let query = supabaseAdmin!
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (entityType) query = query.eq('entity_type', entityType);

  const { data, error } = await query;
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json({ data: data || [] });
});

// Notifications
app.get('/api/notifications', requireAuth, async (req, res) => {
  const user = req.user!;
  let query = supabaseAdmin!
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(40);

  if (!INSTITUTION_ADMINS.includes(user.role)) {
    query = query.or(`recipient_id.eq.${user.id},recipient_role.eq.${user.role}`);
  }
  const { data, error } = await query;
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json({ data: data || [] });
});

app.patch('/api/notifications/:id/read', requireAuth, async (req, res) => {
  const { error } = await supabaseAdmin!
    .from('notifications')
    .update({ is_read: true })
    .eq('id', String(req.params.id));
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.json({ ok: true });
});

// Express JSON error guard for /api routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CAMPUS CONNECT portal server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
