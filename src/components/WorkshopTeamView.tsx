import React, { useMemo, useState } from 'react';
import { Phone, UserPlus, Wrench, X } from 'lucide-react';
import {
  StaffDepartment,
  StaffMember,
  TRADE_LABELS,
  TradeKey,
  TrailerBuild,
} from '../types/workshop';
import { getStageName } from '../utils/formatters';
import { StaffAvatar } from './StaffAvatar';

interface WorkshopTeamViewProps {
  staff: StaffMember[];
  builds: TrailerBuild[];
  onInspectBuild: (buildId: string) => void;
  onAddStaffMember: (member: Omit<StaffMember, 'id' | 'avatarUrl'>) => void;
}

const DEPARTMENTS: Array<'All' | StaffDepartment> = [
  'All',
  'Welding & Chassis',
  'Body & Cladding',
  'Electrical & Solar',
  'Interior & Carpentry',
  'Management & QA',
];

const TRADE_KEYS: TradeKey[] = ['welding', 'body', 'electrical', 'interior'];

export const WorkshopTeamView: React.FC<WorkshopTeamViewProps> = ({
  staff,
  builds,
  onInspectBuild,
  onAddStaffMember,
}) => {
  const [departmentFilter, setDepartmentFilter] = useState<'All' | StaffDepartment>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newDept, setNewDept] = useState<StaffDepartment>('Welding & Chassis');
  const [newPhone, setNewPhone] = useState('+27 82 555 0140');
  const [newShift, setNewShift] = useState('Bay 2 · 07:00 – 16:30');

  const activeBuilds = useMemo(() => builds.filter((b) => !b.completed), [builds]);

  const filteredStaff = useMemo(() => {
    if (departmentFilter === 'All') return staff;
    return staff.filter((s) => s.department === departmentFilter);
  }, [staff, departmentFilter]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRole.trim()) return;

    const tradeMap: Partial<Record<StaffDepartment, TradeKey>> = {
      'Welding & Chassis': 'welding',
      'Body & Cladding': 'body',
      'Electrical & Solar': 'electrical',
      'Interior & Carpentry': 'interior',
    };

    onAddStaffMember({
      name: newName.trim(),
      role: newRole.trim(),
      department: newDept,
      primaryTrade: tradeMap[newDept],
      phone: newPhone.trim(),
      shift: newShift.trim(),
      certifications: ['Workshop Safety & Fabrication QA'],
    });

    setShowAddModal(false);
    setNewName('');
    setNewRole('');
  };

  return (
    <div className="space-y-6">
      {/* Filter & Add Staff Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-200/75 rounded-lg self-start">
          {DEPARTMENTS.map((dept) => {
            const active = departmentFilter === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartmentFilter(dept)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#1F1D1C] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {dept === 'All' ? 'All Staff' : dept.split(' & ')[0]}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#1F1D1C] hover:bg-[#312D2B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Technician</span>
        </button>
      </div>

      {/* Staff Directory Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredStaff.map((member) => {
          const isManager = member.department === 'Management & QA';
          const assignedBuilds = isManager
            ? activeBuilds
            : activeBuilds
                .map((build) => {
                  const assignedTrades = TRADE_KEYS.filter((k) => build.crew[k] === member.id);
                  return { build, assignedTrades };
                })
                .filter((entry) => entry.assignedTrades.length > 0);

          return (
            <article
              key={member.id}
              className="bg-white border border-stone-200 rounded-lg flex flex-col justify-between"
            >
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <StaffAvatar name={member.name} avatarUrl={member.avatarUrl} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-display text-xl font-bold text-[#1F1D1C]">
                          {member.name}
                        </h2>
                        <p className="text-xs font-semibold text-[#D97F5D] mt-0.5">
                          {member.role}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-stone-500 tabular-nums shrink-0">
                        {isManager
                          ? `${activeBuilds.length} QA Oversight`
                          : `${assignedBuilds.length} Active ${
                              assignedBuilds.length === 1 ? 'Build' : 'Builds'
                            }`}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600">
                      <span>{member.department}</span>
                      <span aria-hidden="true" className="text-stone-300">
                        ·
                      </span>
                      <span>{member.shift}</span>
                      <span aria-hidden="true" className="text-stone-300">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Phone className="h-3 w-3 text-stone-400" />
                        {member.phone}
                      </span>
                    </div>

                    <div className="mt-3 text-xs text-stone-500">
                      {member.certifications.join(' · ')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Floor Assignments */}
              <div className="px-5 py-3.5 border-t border-stone-100 bg-stone-50/70">
                <div className="text-[11px] font-semibold text-stone-500 mb-2 flex items-center gap-1.5">
                  <Wrench className="h-3 w-3 text-stone-400" />
                  <span>
                    {isManager ? 'Active Floor Pipeline Oversight' : 'Current Trailer Assignments'}
                  </span>
                </div>

                {isManager ? (
                  <div className="space-y-1.5">
                    {activeBuilds.map((build) => (
                      <button
                        key={build.id}
                        type="button"
                        onClick={() => onInspectBuild(build.id)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded bg-white border border-stone-200 hover:border-stone-300 text-left text-xs transition-colors"
                      >
                        <span className="font-medium text-[#1F1D1C] truncate">
                          Unit #{build.unitNumber} · {build.modelName}
                        </span>
                        <span
                          className={`font-mono text-[11px] shrink-0 ${
                            build.currentStage === 6
                              ? 'text-[#DC2626] font-semibold'
                              : 'text-stone-500'
                          }`}
                        >
                          Stage {build.currentStage}: {getStageName(build.currentStage)}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : assignedBuilds.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    Available for upcoming quotation intake.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {(
                      assignedBuilds as Array<{
                        build: TrailerBuild;
                        assignedTrades: TradeKey[];
                      }>
                    ).map(({ build, assignedTrades }) => {
                      const trimmedClient = build.clientName.trim();
                      const parts = trimmedClient.split(/\s+/);
                      const buyerSurname =
                        parts.length > 1 ? parts.slice(1).join(' ') : trimmedClient;

                      return (
                        <button
                          key={build.id}
                          type="button"
                          onClick={() => onInspectBuild(build.id)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded bg-white border border-stone-200 hover:border-stone-300 text-left text-xs transition-colors"
                        >
                          <span className="font-medium text-[#1F1D1C] truncate">
                            Unit #{build.unitNumber} · {buyerSurname}
                          </span>
                          <span className="text-[11px] text-stone-600 shrink-0">
                            {assignedTrades.map((t) => TRADE_LABELS[t].split(' ')[0]).join(', ')} ·
                            Stage {build.currentStage}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Add Technician Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[1px]"
          onClick={() => setShowAddModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-staff-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-lg border border-stone-200 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#1F1D1C] text-white flex items-center justify-between">
              <h2 id="add-staff-title" className="font-display text-xl font-bold">
                Add Workshop Technician
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-md text-stone-300 hover:text-white hover:bg-[#2F2B29]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Hendrik Fourie"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Role Title
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. TIG Chassis Fabricator"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Department / Trade
                </label>
                <select
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value as StaffDepartment)}
                  className="w-full px-3 py-2 rounded-md border border-stone-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
                >
                  {DEPARTMENTS.filter((d) => d !== 'All').map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Contact Number
                  </label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-stone-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Bay & Shift
                  </label>
                  <input
                    type="text"
                    value={newShift}
                    onChange={(e) => setNewShift(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-stone-300 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#D97F5D] hover:bg-[#C66A48] text-white text-xs font-semibold"
                >
                  Add to Roster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
