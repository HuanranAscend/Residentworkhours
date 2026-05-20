import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
export type AssignmentType = 'service' | 'shift_call' | 'clinic' | 'conference' | 'other';

export type AssignmentConfig = {
  id: string;
  label: string;
  type: AssignmentType;
  sites: string[];
  timeRange?: string;
  isHomeCall?: boolean;
  isCurrent?: boolean;
};

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────
export const PROGRAM_SITES: string[] = [
  'Main Hospital',
  'Green Labs',
  'Johnson Community Clinic',
  'Remote / Online',
  'Other Location',
];

export const SCHEDULE_ASSIGNMENTS: AssignmentConfig[] = [
  // Services
  { id: 'service-nicu',     label: 'NICU',              type: 'service',    sites: ['Main Hospital', 'Green Labs'],                             isCurrent: true  },
  { id: 'service-elective', label: 'Elective',          type: 'service',    sites: ['Main Hospital', 'Green Labs', 'Johnson Community Clinic'], isCurrent: true  },
  { id: 'service-peds',     label: 'General Pediatrics', type: 'service',   sites: ['Main Hospital'],                                          isCurrent: false },
  // Shifts / calls
  { id: 'shift-night-call', label: 'Night Call',        type: 'shift_call', sites: ['Main Hospital'], timeRange: '7 PM – 7 AM', isHomeCall: false, isCurrent: true  },
  { id: 'shift-home-call',  label: 'Home Call',         type: 'shift_call', sites: ['Main Hospital'], timeRange: 'On-call',     isHomeCall: true,  isCurrent: false },
  { id: 'shift-day',        label: 'Day Shift',         type: 'shift_call', sites: ['Main Hospital'], timeRange: '7 AM – 5 PM', isHomeCall: false, isCurrent: false },
  // Clinics
  { id: 'clinic-afternoon', label: 'Afternoon Clinic',  type: 'clinic',     sites: ['Johnson Community Clinic', 'Main Hospital'], timeRange: '1 PM – 5 PM',  isCurrent: true  },
  { id: 'clinic-morning',   label: 'Morning Clinic',    type: 'clinic',     sites: ['Johnson Community Clinic'],                  timeRange: '8 AM – 12 PM', isCurrent: false },
  // Conference / Other
  { id: 'conference',       label: 'Conference',        type: 'conference', sites: PROGRAM_SITES },
  { id: 'other',            label: 'Other',             type: 'other',      sites: PROGRAM_SITES },
];

const TRAINEE_APPROVALS = { internalMoonlighting: true, externalMoonlighting: false };

const HOURS_TYPES_ALL = [
  { id: 'Standard',                label: 'Standard'                },
  { id: 'Home Call (Called In)',   label: 'Home Call (Called In)'   },
  { id: 'Clinical Work From Home', label: 'Clinical Work From Home' },
  ...(TRAINEE_APPROVALS.internalMoonlighting ? [{ id: 'Internal Moonlighting', label: 'Internal Moonlighting' }] : []),
  ...(TRAINEE_APPROVALS.externalMoonlighting ? [{ id: 'External Moonlighting', label: 'External Moonlighting' }] : []),
];

export const ALL_WORK_HOURS_TYPES = HOURS_TYPES_ALL.map(t => t.id);

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
export function getAssignmentById(id: string)               { return SCHEDULE_ASSIGNMENTS.find(a => a.id === id); }
export function getAssignmentLabel(id: string)              { return getAssignmentById(id)?.label ?? id; }
export function getSitesForAssignment(id: string)           { return getAssignmentById(id)?.sites ?? PROGRAM_SITES; }
export function getWorkHoursTypesForAssignment(_id: string) { return ALL_WORK_HOURS_TYPES; }

function assignmentSublabel(a: AssignmentConfig): string | undefined {
  if (a.type === 'shift_call') return `Shift / call${a.timeRange ? ` · ${a.timeRange}` : ''}`;
  if (a.type === 'clinic')     return `Clinic${a.timeRange ? ` · ${a.timeRange}` : ''}`;
  if (a.type === 'service')    return a.sites.length === 1 ? `Service · ${a.sites[0]}` : `Service · ${a.sites.length} sites`;
  if (a.type === 'other')      return 'Moonlighting, release, etc.';
  return undefined;
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared constants
// ─────────────────────────────────────────────────────────────────────────────
const BLUE   = '#2563eb';
const RADIUS = 10;

// ─────────────────────────────────────────────────────────────────────────────
// AssignmentItem — single row inside AssignmentDropdown
// ─────────────────────────────────────────────────────────────────────────────
function AssignmentItem({
  assignment,
  selected,
  onSelect,
}: {
  assignment: AssignmentConfig;
  selected: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const sublabel = assignmentSublabel(assignment);
  return (
    <button
      type="button"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        minHeight: 44,
        padding: sublabel ? '10px 14px' : '0 14px',
        background: selected ? 'rgba(37,99,235,0.07)' : hovered ? '#f9fafb' : 'transparent',
        cursor: 'pointer',
        textAlign: 'left',
        border: 'none',
        transition: 'background 0.08s',
        boxSizing: 'border-box',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onSelect}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, color: '#111827', fontWeight: selected ? 600 : 400, margin: 0, lineHeight: 1.4 }}>
          {assignment.label}
        </p>
        {sublabel && (
          <p style={{ fontSize: 13, color: '#6b7280', margin: '2px 0 0', lineHeight: 1.3 }}>
            {sublabel}
          </p>
        )}
      </div>
      {selected && <Check style={{ width: 15, height: 15, color: BLUE, flexShrink: 0 }} />}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AssignmentGroup — labeled group of AssignmentItems with optional top divider
// ─────────────────────────────────────────────────────────────────────────────
function AssignmentGroup({
  heading,
  items,
  selectedId,
  onSelect,
  divider = false,
}: {
  heading: string;
  items: AssignmentConfig[];
  selectedId: string;
  onSelect: (id: string) => void;
  divider?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      {divider && <div style={{ height: 1, background: '#f3f4f6', margin: '0 12px' }} />}
      <div style={{
        padding: '10px 14px 4px',
        fontSize: 11,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        color: '#9ca3af',
      }}>
        {heading}
      </div>
      {items.map(a => (
        <AssignmentItem
          key={a.id}
          assignment={a}
          selected={selectedId === a.id}
          onSelect={() => onSelect(a.id)}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AssignmentDropdown — rebuilt from scratch
// ─────────────────────────────────────────────────────────────────────────────
function AssignmentDropdown({
  value,
  open,
  onToggle,
  onClose,
  onSelect,
}: {
  value: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open, onClose]);

  // Reset show-all when dropdown closes
  useEffect(() => {
    if (!open) setShowAll(false);
  }, [open]);

  const selectedLabel = getAssignmentById(value)?.label ?? '';

  // Groups
  const scheduledToday  = SCHEDULE_ASSIGNMENTS.filter(a => a.isCurrent && (a.type === 'shift_call' || a.type === 'clinic'));
  const currentServices = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'service');
  const otherGroup      = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'conference' || a.type === 'other');
  const allShiftCalls   = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'shift_call');
  const allClinics      = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'clinic');
  const allServices     = SCHEDULE_ASSIGNMENTS.filter(a => a.type === 'service');

  const handleSelect = (id: string) => {
    onSelect(id);
    onClose();
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      {/* Field label */}
      <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 6, fontWeight: 400, margin: '0 0 6px' }}>
        Assignment
      </p>

      {/* Trigger button */}
      <button
        type="button"
        onClick={onToggle}
        style={{
          height: 48,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          background: '#ffffff',
          border: open ? `1.5px solid ${BLUE}` : '1px solid #d1d5db',
          borderRadius: open ? `${RADIUS}px ${RADIUS}px 0 0` : `${RADIUS}px`,
          cursor: 'pointer',
          boxSizing: 'border-box',
          transition: 'border-color 0.1s, border-radius 0.1s',
        }}
      >
        <span style={{
          fontSize: 14,
          color: value ? '#111827' : '#9ca3af',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          flex: 1,
          textAlign: 'left',
        }}>
          {value ? selectedLabel : 'Select assignment'}
        </span>
        {open
          ? <ChevronUp  style={{ width: 16, height: 16, color: BLUE,     flexShrink: 0, marginLeft: 6 }} />
          : <ChevronDown style={{ width: 16, height: 16, color: '#9ca3af', flexShrink: 0, marginLeft: 6 }} />
        }
      </button>

      {/* Dropdown panel — floats as overlay */}
      {open && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          zIndex: 50,
          background: '#ffffff',
          border: `1.5px solid ${BLUE}`,
          borderTop: 'none',
          borderRadius: `0 0 ${RADIUS}px ${RADIUS}px`,
          maxHeight: 340,
          overflowY: 'auto',
          boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
          boxSizing: 'border-box',
        }}>

          {/* Group 1: Scheduled Today */}
          <AssignmentGroup
            heading="Scheduled Today"
            items={scheduledToday}
            selectedId={value}
            onSelect={handleSelect}
            divider={false}
          />

          {/* Group 2: Current Services */}
          <AssignmentGroup
            heading="Current Services"
            items={currentServices}
            selectedId={value}
            onSelect={handleSelect}
            divider={scheduledToday.length > 0}
          />

          {/* Group 3: Other */}
          <AssignmentGroup
            heading="Other"
            items={otherGroup}
            selectedId={value}
            onSelect={handleSelect}
            divider={true}
          />

          {/* Show all — expanded groups */}
          {showAll && (
            <>
              <AssignmentGroup
                heading="All Shifts & Calls"
                items={allShiftCalls}
                selectedId={value}
                onSelect={handleSelect}
                divider={true}
              />
              <AssignmentGroup
                heading="All Clinics"
                items={allClinics}
                selectedId={value}
                onSelect={handleSelect}
                divider={true}
              />
              <AssignmentGroup
                heading="All Services"
                items={allServices}
                selectedId={value}
                onSelect={handleSelect}
                divider={true}
              />
            </>
          )}

          {/* Footer toggle row */}
          <div style={{ height: 1, background: '#f3f4f6' }} />
          <button
            type="button"
            onClick={e => { e.stopPropagation(); setShowAll(v => !v); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              width: '100%',
              padding: '11px 14px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: 14,
              color: BLUE,
              boxSizing: 'border-box',
            }}
          >
            <ChevronDown style={{
              width: 14,
              height: 14,
              color: BLUE,
              flexShrink: 0,
              transform: showAll ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.15s',
            }} />
            {showAll ? 'Show fewer' : 'Show all assignments'}
          </button>

        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FieldDropdown — generic overlay dropdown used for Site and Hours Type
// ─────────────────────────────────────────────────────────────────────────────
type DropdownRow     = { id: string; label: string; sublabel?: string };
type DropdownSection = { heading?: string; rows: DropdownRow[] };

function GenericRowItem({
  row, selected, onSelect,
}: {
  row: DropdownRow;
  selected: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        minHeight: 44,
        padding: row.sublabel ? '10px 14px' : '0 14px',
        background: selected ? 'rgba(37,99,235,0.07)' : hovered ? '#f9fafb' : 'transparent',
        cursor: 'pointer',
        textAlign: 'left',
        border: 'none',
        transition: 'background 0.08s',
        boxSizing: 'border-box',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onSelect}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, color: '#111827', fontWeight: selected ? 600 : 400, margin: 0, lineHeight: 1.4 }}>
          {row.label}
        </p>
        {row.sublabel && (
          <p style={{ fontSize: 13, color: '#6b7280', margin: '2px 0 0', lineHeight: 1.3 }}>
            {row.sublabel}
          </p>
        )}
      </div>
      {selected && <Check style={{ width: 15, height: 15, color: BLUE, flexShrink: 0 }} />}
    </button>
  );
}

function FieldDropdown({
  label, placeholder, value, valueLabel,
  disabled, open, onToggle, onClose,
  sections, onSelect, zIndex = 40,
}: {
  label: string;
  placeholder: string;
  value: string;
  valueLabel: string;
  disabled?: boolean;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  sections: DropdownSection[];
  onSelect: (id: string) => void;
  zIndex?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open, onClose]);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 6, fontWeight: 400, margin: '0 0 6px' }}>
        {label}
      </p>
      <button
        type="button"
        disabled={disabled}
        onClick={disabled ? undefined : onToggle}
        style={{
          height: 48,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          background: disabled ? '#f8fafc' : '#ffffff',
          border: open ? `1.5px solid ${BLUE}` : '1px solid #d1d5db',
          borderRadius: open ? `${RADIUS}px ${RADIUS}px 0 0` : `${RADIUS}px`,
          opacity: disabled ? 0.38 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
          boxSizing: 'border-box',
          transition: 'border-color 0.1s, border-radius 0.1s, opacity 0.1s',
        }}
      >
        <span style={{
          fontSize: 14,
          color: value ? '#111827' : '#9ca3af',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          flex: 1,
          textAlign: 'left',
        }}>
          {value ? valueLabel : placeholder}
        </span>
        {open
          ? <ChevronUp  style={{ width: 16, height: 16, color: BLUE,                              flexShrink: 0, marginLeft: 6 }} />
          : <ChevronDown style={{ width: 16, height: 16, color: disabled ? '#d1d5db' : '#9ca3af', flexShrink: 0, marginLeft: 6 }} />
        }
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          zIndex,
          background: '#ffffff',
          border: `1.5px solid ${BLUE}`,
          borderTop: 'none',
          borderRadius: `0 0 ${RADIUS}px ${RADIUS}px`,
          maxHeight: 320,
          overflowY: 'auto',
          boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
          boxSizing: 'border-box',
        }}>
          {sections.map((section, si) => (
            <div key={si}>
              {si > 0 && <div style={{ height: 1, background: '#f3f4f6', margin: '0 12px' }} />}
              {section.heading && (
                <div style={{
                  padding: '10px 14px 4px',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#9ca3af',
                }}>
                  {section.heading}
                </div>
              )}
              {section.rows.map(row => (
                <GenericRowItem
                  key={row.id}
                  row={row}
                  selected={row.id === value}
                  onSelect={() => { onSelect(row.id); onClose(); }}
                />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
type CheckInSelectionFormProps = {
  assignment: string;
  site: string;
  workHoursType: string;
  onAssignmentChange: (id: string) => void;
  onSiteChange: (site: string) => void;
  onWorkHoursTypeChange: (type: string) => void;
  size?: 'xs' | 'sm' | 'md';
};

export function CheckInSelectionForm({
  assignment, site, workHoursType,
  onAssignmentChange, onSiteChange, onWorkHoursTypeChange,
}: CheckInSelectionFormProps) {
  const [openField, setOpenField] = useState<'assignment' | 'site' | 'hours' | null>(null);

  const selectedAssignment = getAssignmentById(assignment);
  const siteEnabled  = !!assignment;
  const hoursEnabled = !!assignment && !!site;

  const toggle = (field: 'assignment' | 'site' | 'hours') =>
    setOpenField(prev => prev === field ? null : field);

  // Auto-advance after assignment pick
  const handleAssignmentSelect = (id: string) => {
    onAssignmentChange(id);
    onSiteChange('');
    onWorkHoursTypeChange('');
    const sites = getAssignmentById(id)?.sites ?? [];
    if (sites.length === 1) {
      onSiteChange(sites[0]);
      setTimeout(() => setOpenField('hours'), 0);
    } else {
      setOpenField('site');
    }
  };

  const handleSiteSelect = (s: string) => {
    onSiteChange(s);
    onWorkHoursTypeChange('');
    setOpenField('hours');
  };

  const handleHoursSelect = (t: string) => {
    onWorkHoursTypeChange(t);
    setOpenField(null);
  };

  // Site sections
  const assignmentSites = getSitesForAssignment(assignment);
  const otherSites = PROGRAM_SITES.filter(s => !assignmentSites.includes(s));
  let siteSections: DropdownSection[] = [];
  if (assignment) {
    const aType = selectedAssignment?.type;
    if (aType === 'conference' || aType === 'other') {
      siteSections = [{ rows: PROGRAM_SITES.map(s => ({ id: s, label: s })) }];
    } else {
      siteSections = [
        { heading: 'Associated sites', rows: assignmentSites.map(s => ({ id: s, label: s })) },
        ...(otherSites.length > 0 ? [{ heading: 'Other program sites', rows: otherSites.map(s => ({ id: s, label: s })) }] : []),
      ];
    }
  }

  // Hours sections
  const hoursSections: DropdownSection[] = [{ rows: HOURS_TYPES_ALL.map(t => ({ id: t.id, label: t.label })) }];

  // Home call hint
  const showHomeCallHint =
    workHoursType === 'Home Call (Called In)' &&
    !!selectedAssignment &&
    (selectedAssignment.type === 'service' || selectedAssignment.type === 'clinic' || selectedAssignment.type === 'conference');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Field 1 — Assignment (custom dropdown) */}
      <AssignmentDropdown
        value={assignment}
        open={openField === 'assignment'}
        onToggle={() => toggle('assignment')}
        onClose={() => setOpenField(null)}
        onSelect={handleAssignmentSelect}
      />

      {/* Field 2 — Site */}
      <FieldDropdown
        label="Site"
        placeholder="Select site"
        value={site}
        valueLabel={site}
        disabled={!siteEnabled}
        open={openField === 'site'}
        onToggle={() => toggle('site')}
        onClose={() => setOpenField(null)}
        sections={siteSections}
        onSelect={handleSiteSelect}
        zIndex={40}
      />

      {/* Field 3 — Hours Type */}
      <div>
        <FieldDropdown
          label="Hours Type"
          placeholder="Select hours type"
          value={workHoursType}
          valueLabel={workHoursType}
          disabled={!hoursEnabled}
          open={openField === 'hours'}
          onToggle={() => toggle('hours')}
          onClose={() => setOpenField(null)}
          sections={hoursSections}
          onSelect={handleHoursSelect}
          zIndex={30}
        />
        {showHomeCallHint && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginTop: 8, padding: '8px 12px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8 }}>
            <span style={{ fontSize: 12, color: '#111827', lineHeight: 1.5 }}>
              Home call is uncommon for this assignment — confirm if correct.
            </span>
          </div>
        )}
      </div>

    </div>
  );
}
