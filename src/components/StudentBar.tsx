import { Volume2, VolumeX, Bell, User } from 'lucide-react';
import { StudentProfile } from '../types';

interface StudentBarProps {
  student: StudentProfile;
  onStudentChange: (next: StudentProfile) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTestSound: () => void;
}

export default function StudentBar({
  student,
  onStudentChange,
  soundEnabled,
  onToggleSound,
  onTestSound,
}: StudentBarProps) {
  return (
    <section
      aria-label="學生資料與音效設定"
      className="no-print border-b border-slate-200 bg-[#F8FAFC]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-3 lg:max-w-2xl">
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-700">
              <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              學號
            </span>
            <input
              type="text"
              value={student.studentId}
              onChange={(e) =>
                onStudentChange({ ...student, studentId: e.target.value })
              }
              placeholder="例如：11301234"
              className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900 tabular-nums placeholder:font-sans placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span className="shrink-0 font-medium text-slate-700">姓名</span>
            <input
              type="text"
              value={student.name}
              onChange={(e) =>
                onStudentChange({ ...student, name: e.target.value })
              }
              placeholder="輸入學生姓名"
              className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span className="shrink-0 font-medium text-slate-700">班級</span>
            <input
              type="text"
              value={student.className}
              onChange={(e) =>
                onStudentChange({ ...student, className: e.target.value })
              }
              placeholder="選填（如：餐飲二甲）"
              className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
            />
          </label>
        </div>

        <div className="flex items-center gap-2 self-end lg:self-auto">
          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              soundEnabled
                ? 'border-[#0369A1]/25 bg-[#0369A1]/8 text-[#0369A1] hover:bg-[#0369A1]/14'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-700'
            }`}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{soundEnabled ? '答題音效：開啟' : '答題音效：靜音'}</span>
          </button>

          <button
            type="button"
            onClick={onTestSound}
            disabled={!soundEnabled}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            <span>試聽</span>
          </button>
        </div>
      </div>
    </section>
  );
}
