import { useState } from 'react';
import { MapPinOff } from 'lucide-react';
import { EntityCrudPanel } from '../components/EntityCrudPanel';
import { usePortal } from '../context/PortalContext';

const TABS = ['Buses', 'Drivers', 'Routes', 'Stops', 'Registrations'] as const;

export function TransportPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Buses');
  const { config } = usePortal();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#10182B] dark:text-white tracking-tight">
          Transportation Management
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage fleet vehicles, drivers, routes, stops, and student transport passes synchronized with TransitSmart.
        </p>
      </div>

      {/* Honest GPS & Map Provider Readiness Panel (Never fakes live GPS positions) */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#F5F7FC] dark:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
            <MapPinOff className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#10182B] dark:text-white">
              Live GPS Tracking: Offline / Unconfigured
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
              Live vehicle positions appear only when connected to a verified driver GPS app or
              onboard hardware device writing to <span className="font-mono">buses.last_latitude</span>{' '}
              and <span className="font-mono">buses.last_longitude</span>. Map provider key:{' '}
              {config?.mapsConfigured ? 'Configured' : 'Not configured (set VITE_GOOGLE_MAPS_API_KEY)'}.
              No simulated GPS positions are displayed.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-[#E4E8F2] dark:border-slate-800 rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
              tab === t ? 'bg-[#10182B] text-white dark:bg-[#3867FF]' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Buses' && (
        <EntityCrudPanel
          entity="buses"
          title="Fleet Buses"
          description="Register college vehicles, seating capacity, and real GPS hardware IDs."
          addLabel="Add Bus"
          columns={[
            { key: 'bus_number', label: 'Bus No.', mono: true },
            { key: 'registration_plate', label: 'Plate', mono: true },
            { key: 'capacity', label: 'Seats', mono: true },
            { key: 'gps_status', label: 'GPS Feed' },
            { key: 'status', label: 'Vehicle Status' },
          ]}
          fields={[
            { key: 'bus_number', label: 'Bus Number', required: true, placeholder: 'BUS-01' },
            { key: 'registration_plate', label: 'Registration Plate', required: true },
            { key: 'capacity', label: 'Capacity', type: 'number', required: true, defaultValue: 50 },
            { key: 'driver_id', label: 'Driver ID (UUID)' },
            { key: 'gps_device_id', label: 'GPS Hardware Device ID' },
            {
              key: 'gps_status',
              label: 'GPS Status',
              type: 'select',
              defaultValue: 'unconfigured',
              options: [
                { label: 'Unconfigured', value: 'unconfigured' },
                { label: 'Offline', value: 'offline' },
                { label: 'Online (Hardware Verified)', value: 'online' },
              ],
            },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Active',
              options: ['Active', 'Maintenance', 'Inactive'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}

      {tab === 'Drivers' && (
        <EntityCrudPanel
          entity="drivers"
          title="Drivers"
          description="Maintain driver profiles, license numbers, and contact details."
          addLabel="Add Driver"
          columns={[
            { key: 'full_name', label: 'Driver Name' },
            { key: 'license_number', label: 'License No.', mono: true },
            { key: 'phone', label: 'Phone', mono: true },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { key: 'full_name', label: 'Full Name', required: true },
            { key: 'license_number', label: 'License Number', required: true },
            { key: 'phone', label: 'Phone Number', required: true },
            {
              key: 'status',
              label: 'Status',
              type: 'select',
              defaultValue: 'Active',
              options: ['Active', 'On Leave', 'Inactive'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}

      {tab === 'Routes' && (
        <EntityCrudPanel
          entity="bus_routes"
          title="Bus Routes"
          description="Configure official college transport routes, timings, and annual fees."
          addLabel="Add Route"
          columns={[
            { key: 'route_code', label: 'Code', mono: true },
            { key: 'route_name', label: 'Route Name' },
            { key: 'start_point', label: 'Origin' },
            { key: 'end_point', label: 'Destination' },
            { key: 'annual_fee', label: 'Fee', mono: true },
          ]}
          fields={[
            { key: 'route_code', label: 'Route Code', required: true, placeholder: 'R-01' },
            { key: 'route_name', label: 'Route Name', required: true },
            { key: 'bus_id', label: 'Assigned Bus ID (UUID)' },
            { key: 'start_point', label: 'Start Point', required: true },
            { key: 'end_point', label: 'End Point', required: true },
            { key: 'departure_time', label: 'Departure Time', type: 'time' },
            { key: 'return_time', label: 'Return Time', type: 'time' },
            { key: 'annual_fee', label: 'Annual Fee', type: 'number', defaultValue: 0 },
          ]}
        />
      )}

      {tab === 'Stops' && (
        <EntityCrudPanel
          entity="bus_stops"
          title="Route Stops"
          description="Maintain verified stop coordinates and scheduled pickup times."
          addLabel="Add Stop"
          columns={[
            { key: 'sequence_order', label: 'Seq', mono: true },
            { key: 'stop_name', label: 'Stop Name' },
            { key: 'pickup_time', label: 'Pickup', mono: true },
            { key: 'latitude', label: 'Latitude', mono: true },
            { key: 'longitude', label: 'Longitude', mono: true },
          ]}
          fields={[
            { key: 'route_id', label: 'Route ID (UUID)', required: true },
            { key: 'stop_name', label: 'Stop Name', required: true },
            { key: 'sequence_order', label: 'Sequence Order', type: 'number', required: true, defaultValue: 1 },
            { key: 'pickup_time', label: 'Pickup Time', type: 'time' },
            { key: 'latitude', label: 'Latitude', type: 'number' },
            { key: 'longitude', label: 'Longitude', type: 'number' },
          ]}
        />
      )}

      {tab === 'Registrations' && (
        <EntityCrudPanel
          entity="transport_registrations"
          title="Student Transport Registrations"
          description="Assign students to routes and stops with fee status tracking."
          addLabel="Register Student"
          columns={[
            { key: 'student_id', label: 'Student', mono: true, format: (v) => String(v || '').slice(0, 8) },
            { key: 'academic_year', label: 'Year', mono: true },
            { key: 'fee_amount', label: 'Fee', mono: true },
            { key: 'fee_status', label: 'Fee Status' },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { key: 'student_id', label: 'Student ID (UUID)', required: true },
            { key: 'route_id', label: 'Route ID (UUID)', required: true },
            { key: 'stop_id', label: 'Stop ID (UUID)' },
            { key: 'academic_year', label: 'Academic Year', required: true, placeholder: '2026-2027' },
            { key: 'fee_amount', label: 'Fee Amount', type: 'number', defaultValue: 0 },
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
              options: ['Active', 'Cancelled'].map((v) => ({ label: v, value: v })),
            },
          ]}
        />
      )}
    </div>
  );
}
