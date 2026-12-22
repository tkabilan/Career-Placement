import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToCsv(filename: string, rows: Record<string, unknown>[]): void {
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToExcel(filename: string, sheetName: string, rows: Record<string, unknown>[]): void {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportToPdf(
  title: string,
  subtitle: string,
  columns: string[],
  rows: (string | number)[][]
): void {
  const doc = new jsPDF({ orientation: columns.length > 6 ? 'landscape' : 'portrait' });
  doc.setFontSize(16);
  doc.setTextColor(16, 24, 43);
  doc.text('CAMPUS CONNECT — Central Data Management Portal', 14, 16);

  doc.setFontSize(12);
  doc.text(title, 14, 24);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`${subtitle} · Generated ${new Date().toLocaleString()}`, 14, 30);

  autoTable(doc, {
    head: [columns],
    body: rows,
    startY: 36,
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [16, 24, 43], textColor: 255 },
  });

  doc.save(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.pdf`);
}

export const STUDENT_IMPORT_TEMPLATE_COLUMNS = [
  'register_number',
  'full_name',
  'department_code',
  'college_email',
  'personal_email',
  'phone',
  'date_of_birth',
  'gender',
  'blood_group',
  'admission_year',
  'current_year',
  'semester',
  'section',
  'batch',
  'status',
  'address',
  'city',
  'state',
  'postal_code',
  'guardian_name',
  'guardian_relationship',
  'guardian_phone',
  'guardian_email',
];

export function downloadStudentTemplate(format: 'csv' | 'xlsx'): void {
  const sampleRow: Record<string, string | number> = {
    register_number: '2026CSE001',
    full_name: 'Sample Student Name (Replace Before Import)',
    department_code: 'CSE',
    college_email: 'student.name@college.edu',
    personal_email: '',
    phone: '+91 9000000000',
    date_of_birth: '2006-05-14',
    gender: 'Female',
    blood_group: 'O+',
    admission_year: 2026,
    current_year: 1,
    semester: 1,
    section: 'A',
    batch: '2026-2030',
    status: 'Active',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    guardian_name: '',
    guardian_relationship: 'Parent',
    guardian_phone: '',
    guardian_email: '',
  };

  if (format === 'csv') {
    exportToCsv('campus_connect_student_import_template.csv', [sampleRow]);
  } else {
    exportToExcel('campus_connect_student_import_template.xlsx', 'Students', [sampleRow]);
  }
}
