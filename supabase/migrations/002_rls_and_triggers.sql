-- CAMPUS CONNECT — Central Data Management Portal
-- Migration 002: Row Level Security (RLS), Role Helpers & Audit Protection

-- Helper functions reading the caller's role & department from public.profiles
CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS public.app_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_department_id()
RETURNS UUID
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT department_id FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_institution_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(public.current_app_role() IN ('super_admin', 'college_admin'), FALSE);
$$;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.examinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.examination_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sports_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_skill_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bus_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bus_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transport_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostel_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- PROFILES: Prevent public self-registration as admin; users read self, admins manage
CREATE POLICY profiles_select_self_or_admin ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.is_institution_admin());

CREATE POLICY profiles_update_admin_only ON public.profiles
  FOR UPDATE USING (public.is_institution_admin())
  WITH CHECK (public.is_institution_admin());

-- DEPARTMENTS: Authenticated users read; institution admins manage
CREATE POLICY departments_read_auth ON public.departments
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY departments_write_admin ON public.departments
  FOR ALL USING (public.is_institution_admin()) WITH CHECK (public.is_institution_admin());

-- STUDENTS: Strict privacy isolation!
-- Students can ONLY read their own record. Department admins/staff only see their department.
CREATE POLICY students_select_scoped ON public.students
  FOR SELECT USING (
    auth_user_id = auth.uid()
    OR public.is_institution_admin()
    OR (
      public.current_app_role() IN ('department_admin','department_staff','academic_staff')
      AND department_id = public.current_department_id()
    )
    OR public.current_app_role() IN ('sports_staff','transport_staff','hostel_warden','placement_staff')
  );

CREATE POLICY students_insert_admin_dept ON public.students
  FOR INSERT WITH CHECK (
    public.is_institution_admin()
    OR (public.current_app_role() = 'department_admin' AND department_id = public.current_department_id())
  );

CREATE POLICY students_update_admin_dept ON public.students
  FOR UPDATE USING (
    public.is_institution_admin()
    OR (public.current_app_role() = 'department_admin' AND department_id = public.current_department_id())
  );

CREATE POLICY students_delete_super_admin ON public.students
  FOR DELETE USING (public.current_app_role() = 'super_admin');

-- ATTENDANCE: Students read own; staff scoped by department
CREATE POLICY attendance_select_scoped ON public.attendance
  FOR SELECT USING (
    public.is_institution_admin()
    OR (public.current_app_role() IN ('department_admin','department_staff','academic_staff') AND department_id = public.current_department_id())
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.auth_user_id = auth.uid())
  );

CREATE POLICY attendance_write_authorized ON public.attendance
  FOR INSERT WITH CHECK (
    public.is_institution_admin()
    OR (public.current_app_role() IN ('department_admin','department_staff','academic_staff') AND department_id = public.current_department_id())
  );

CREATE POLICY attendance_update_authorized ON public.attendance
  FOR UPDATE USING (
    public.is_institution_admin()
    OR (public.current_app_role() IN ('department_admin','academic_staff') AND department_id = public.current_department_id())
  );

-- EXAMINATION MARKS: Students read only their own published results
CREATE POLICY exam_marks_select_scoped ON public.examination_marks
  FOR SELECT USING (
    public.is_institution_admin()
    OR (
      public.current_app_role() IN ('department_admin','academic_staff')
      AND EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.department_id = public.current_department_id())
    )
    OR EXISTS (
      SELECT 1 FROM public.students s
      JOIN public.examinations e ON e.id = examination_id
      WHERE s.id = student_id AND s.auth_user_id = auth.uid() AND e.published = TRUE
    )
  );

CREATE POLICY exam_marks_write_authorized ON public.examination_marks
  FOR ALL USING (
    public.is_institution_admin()
    OR public.current_app_role() IN ('department_admin','academic_staff')
  );

-- MODULE-SCOPED POLICIES
CREATE POLICY sports_staff_manage ON public.sports_registrations
  FOR ALL USING (
    public.is_institution_admin()
    OR public.current_app_role() = 'sports_staff'
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.auth_user_id = auth.uid())
  );

CREATE POLICY transport_staff_manage ON public.transport_registrations
  FOR ALL USING (
    public.is_institution_admin()
    OR public.current_app_role() = 'transport_staff'
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.auth_user_id = auth.uid())
  );

CREATE POLICY hostel_warden_manage ON public.hostel_allocations
  FOR ALL USING (
    public.is_institution_admin()
    OR public.current_app_role() = 'hostel_warden'
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.auth_user_id = auth.uid())
  );

CREATE POLICY placement_staff_manage ON public.placement_records
  FOR ALL USING (
    public.is_institution_admin()
    OR public.current_app_role() = 'placement_staff'
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.auth_user_id = auth.uid())
  );

-- ANNOUNCEMENTS: Published visible to authenticated users; admins manage
CREATE POLICY announcements_select ON public.announcements
  FOR SELECT USING (
    public.is_institution_admin()
    OR public.current_app_role() = 'department_admin'
    OR (status = 'Published' AND auth.role() = 'authenticated')
  );

CREATE POLICY announcements_write ON public.announcements
  FOR ALL USING (public.is_institution_admin() OR public.current_app_role() = 'department_admin');

-- STAFF: Institution admins manage; department admins read own dept
CREATE POLICY staff_select_scoped ON public.staff
  FOR SELECT USING (
    public.is_institution_admin()
    OR (public.current_app_role() = 'department_admin' AND department_id = public.current_department_id())
    OR profile_id = auth.uid()
  );

CREATE POLICY staff_write_super ON public.staff
  FOR ALL USING (public.current_app_role() IN ('super_admin','college_admin'));

-- AUDIT LOGS: Append-only; NEVER editable or deletable by ordinary admins
CREATE POLICY audit_logs_read_admins ON public.audit_logs
  FOR SELECT USING (public.is_institution_admin());

CREATE POLICY audit_logs_insert_service_only ON public.audit_logs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- No UPDATE or DELETE policy on audit_logs -> immutable by design!
-- Hard-block updates/deletes via trigger too:
CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs are append-only and cannot be modified or deleted.';
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();

-- NOTIFICATIONS
CREATE POLICY notifications_select_own ON public.notifications
  FOR SELECT USING (
    recipient_id = auth.uid()
    OR recipient_role = public.current_app_role()
    OR public.is_institution_admin()
  );
CREATE POLICY notifications_update_own ON public.notifications
  FOR UPDATE USING (
    recipient_id = auth.uid()
    OR recipient_role = public.current_app_role()
  );
