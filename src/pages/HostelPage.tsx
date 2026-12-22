import { useState } from 'react';
import { EntityCrudPanel } from '../components/EntityCrudPanel';

const TABS = ['Hostels', 'Rooms', 'Allocations', 'Complaints', 'Leave Requests', 'Visitors', 'Food Menus'] as const;

export function HostelPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Hostels');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Hostel Management
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Warden operations console for residential buildings, room occupancy, student allocations, leave approvals, complaints, visitors, and menus synced with HostelConnect.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
              tab === t ? 'bg-[#10182B] text-white dark:bg-[#3867FF]' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Hostels' && (
        <EntityCrudPanel
          entity="hostels"
          title="Hostel Buildings"
          description="Register residential blocks and assigned wardens."
          addLabel="Add Hostel"
          columns={[
            { key: 'building_code', label: 'Code', mono: true },
            { key: 'name', label: 'Hostel Name' },
            { key: 'hostel_type', label: 'Type' },
            { key: 'total_floors', label: 'Floors', mono: true },
            { key: 'warden_name', label: 'Warden' },
          ]}
          fields={[
            { key: 'building_code', label: 'Building Code', required: true },
            { key: 'name', label: 'Hostel Name', required: true },
            {
              key: 'hostel_type',
              label: 'Type',
              type: 'select',
              required: true,
              defaultValue: 'Boys',
              options: ['Boys', 'Girls', 'Co-Ed'].map((v) => ({ label: v, value: v })),
            },
            { key: 'total_floors', label: 'Total Floors', type: 'number', defaultValue: 3 },
            { key: 'warden_name', label: 'Warden Name' },
            { key: 'warden_phone', label: 'Warden Phone' },
          ]}
        />
      )}

      {tab === 'Rooms' && (
        <EntityCrudPanel
          entity="hostel_rooms"
          title="Rooms"
          description="Track capacity, current occupancy, fees, and availability."
          addLabel="Add Room"
          columns={[
            { key: 'room_number', label: 'Room', mono: true },
            { key: 'floor', label: 'Floor', mono: true },
            { key: 'room_type', label: 'Type' },
            { key: 'occupied_count', label: 'Occupied', mono: true },
            { key: 'capacity', label: 'Capacity', mono: true },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { key: 'hostel_id', label: 'Hostel ID (UUID)', required: true },
            { key: 'room_number', label: 'Room Number', required: true },
            { key: 'floor', label: 'Floor', type: 'number', defaultValue: 1 },
            { key: 'capacity', label: 'Capacity', type: 'number', defaultValue: 4 },
            { key: 'occupied_count', label: 'Occupied Count', type: 'number', defaultValue: 0 },
            { key: 'room_type', label: 'Room Type', defaultValue: 'Standard' },
            { key: 'annual_fee', label: 'Annual Fee', type: 'number', defaultValue: 0 },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Available',
              options: ['Available', 'Full', 'Maintenance'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}

      {tab === 'Allocations' && (
        <EntityCrudPanel
          entity="hostel_allocations"
          title="Student Room Allocations"
          description="Manage active resident assignments and fee status."
          addLabel="Allocate Room"
          columns={[
            { key: 'student_id', label: 'Student', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'room_id', label: 'Room ID', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'allocated_date', label: 'Allocated', mono: true },
            { key: 'fee_status', label: 'Fee Status' },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'room_id', label: 'Room ID (UUID)', required: true },
            { key: 'allocated_date', label: 'Allocated Date', type: 'date' },
            {
              key: 'fee_status',
              label: 'Fee Status',
              type: 'select',
              defaultValue: 'Pending',
              options: ['Paid', 'Pending', 'Partial', 'Exempt'].map((v) => ({ label: v, value: v })),
            },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Active',
              options: ['Active', 'Vacated'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}

      {tab === 'Complaints' && (
        <EntityCrudPanel
          entity="hostel_complaints"
          title="Complaints"
          description="Track maintenance and residential grievances through resolution."
          addLabel="Log Complaint"
          columns={[
            { key: 'category', label: 'Category' },
            { key: 'description', label: 'Description' },
            { key: 'status', label: 'Status' },
            { key: 'resolution_notes', label: 'Resolution' },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'hostel_id', label: 'Hostel ID (UUID)', required: true },
            { key: 'category', label: 'Category', required: true },
            { key: 'description', label: 'Description', type: 'textarea', required: true },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Open',
              options: ['Open', 'In Progress', 'Resolved', 'Closed'].map((v) => ({ label: v, value: v })),
            },
            { key: 'resolution_notes', label: 'Resolution Notes', type: 'textarea' },
          ]}
        />
      )}

      {tab === 'Leave Requests' && (
        <EntityCrudPanel
          entity="hostel_leave_requests"
          title="Leave Applications"
          description="Review and approve resident out-pass and home leave requests."
          addLabel="Add Leave Request"
          columns={[
            { key: 'student_id', label: 'Student', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'from_date', label: 'From', mono: true },
            { key: 'to_date', label: 'To', mono: true },
            { key: 'reason', label: 'Reason' },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'hostel_id', label: 'Hostel ID (UUID)', required: true },
            { key: 'from_date', label: 'From Date', type: 'date', required: true },
            { key: 'to_date', label: 'To Date', type: 'date', required: true },
            { key: 'reason', label: 'Reason', type: 'textarea', required: true },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Pending',
              options: ['Pending', 'Approved', 'Rejected'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}

      {tab === 'Visitors' && (
        <EntityCrudPanel
          entity="hostel_visitors"
          title="Visitor Log"
          description="Maintain check-in records for authorized hostel visitors."
          addLabel="Log Visitor"
          columns={[
            { key: 'visitor_name', label: 'Visitor' },
            { key: 'relationship', label: 'Relationship' },
            { key: 'phone', label: 'Phone', mono: true },
            { key: 'check_in', label: 'Check-In', mono: true },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'hostel_id', label: 'Hostel ID (UUID)', required: true },
            { key: 'visitor_name', label: 'Visitor Name', required: true },
            { key: 'relationship', label: 'Relationship' },
            { key: 'phone', label: 'Phone' },
          ]}
        />
      )}

      {tab === 'Food Menus' && (
        <EntityCrudPanel
          entity="hostel_menus"
          title="Weekly Food Menus"
          description="Publish dining schedules visible to residents in HostelConnect."
          addLabel="Add Day Menu"
          columns={[
            { key: 'day_of_week', label: 'Day' },
            { key: 'breakfast', label: 'Breakfast' },
            { key: 'lunch', label: 'Lunch' },
            { key: 'dinner', label: 'Dinner' },
          ]}
          fields={[
            { key: 'hostel_id', label: 'Hostel ID (UUID)', required: true },
            {
              key: 'day_of_week',
              label: 'Day',
              type: 'select',
              required: true,
              options: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => ({
                label: d,
                value: d,
              })),
            },
            { key: 'breakfast', label: 'Breakfast' },
            { key: 'lunch', label: 'Lunch' },
            { key: 'snacks', label: 'Snacks' },
            { key: 'dinner', label: 'Dinner' },
          ]}
        />
      )}
    </div>
  );
}
