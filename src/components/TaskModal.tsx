import { useEffect, useState, type FormEvent } from 'react';
import { Bell, X } from 'lucide-react';
import { TASK_ICON_OPTIONS, TaskIcon } from './TaskIcon';
import type { TranslationDictionary } from '../i18n/translations';
import type { Task, TaskCategory, TaskIconName } from '../types';

export interface TaskFormPayload {
  title: string;
  description: string;
  targetLabel: string;
  category: TaskCategory;
  icon: TaskIconName;
  reminderTime: string | null;
}

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  t: TranslationDictionary;
  onClose: () => void;
  onSubmit: (payload: TaskFormPayload) => void;
}

const CATEGORIES: TaskCategory[] = ['body', 'spirit', 'mind', 'craft'];

export function TaskModal({ isOpen, editingTask, t, onClose, onSubmit }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetLabel, setTargetLabel] = useState('');
  const [category, setCategory] = useState<TaskCategory>('body');
  const [icon, setIcon] = useState<TaskIconName>('flame');
  const [reminderTime, setReminderTime] = useState<string>('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description ?? '');
      setTargetLabel(editingTask.targetLabel ?? '');
      setCategory(editingTask.category);
      setIcon(editingTask.icon);
      setReminderTime(editingTask.reminderTime ?? '');
    } else {
      setTitle('');
      setDescription('');
      setTargetLabel('');
      setCategory('body');
      setIcon('flame');
      setReminderTime('');
    }
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSubmit({
      title: trimmed,
      description: description.trim(),
      targetLabel: targetLabel.trim(),
      category,
      icon,
      reminderTime: reminderTime.trim() ? reminderTime.trim() : null,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-fade-up w-full max-w-md rounded-t-3xl border border-white/12 bg-[#0c0c0f]/95 p-5 shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            {editingTask ? t.tasks.formTitleEdit : t.tasks.formTitleAdd}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-300">
              {t.tasks.nameLabel}
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.tasks.namePlaceholder}
              className="w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-amber-400/55"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                {t.tasks.targetLabel}
              </label>
              <input
                type="text"
                value={targetLabel}
                onChange={(e) => setTargetLabel(e.target.value)}
                placeholder={t.tasks.targetPlaceholder}
                className="w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-amber-400/55"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                {t.tasks.categoryLabel}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full rounded-xl border border-white/12 bg-[#0c0c0f] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-amber-400/55"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-300">
              {t.tasks.descLabel}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.tasks.descPlaceholder}
              className="w-full resize-none rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-amber-400/55"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-neutral-300">
              <Bell className="h-3.5 w-3.5 text-amber-300" />
              {t.reminders.taskTimeLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="font-num flex-1 rounded-xl border border-white/12 bg-black/50 px-3.5 py-2 text-sm text-white outline-none transition-colors focus:border-amber-400/55"
              />
              {reminderTime && (
                <button
                  type="button"
                  onClick={() => setReminderTime('')}
                  className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-neutral-300 hover:bg-white/[0.1]"
                >
                  {t.reminders.clearTime}
                </button>
              )}
            </div>
            <p className="mt-1 text-[10px] text-neutral-500">{t.reminders.taskTimeHint}</p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-300">
              {t.tasks.iconLabel}
            </label>
            <div className="grid grid-cols-5 gap-2">
              {TASK_ICON_OPTIONS.map((name) => {
                const active = icon === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setIcon(name)}
                    className={`cursor-pointer flex h-10 items-center justify-center rounded-xl border transition-all ${
                      active
                        ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                        : 'border-white/10 bg-white/[0.03] text-neutral-400 hover:border-white/25 hover:text-neutral-200'
                    }`}
                  >
                    <TaskIcon name={name} className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-neutral-300 transition-colors hover:bg-white/[0.08]"
            >
              {t.actions.cancel}
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl border border-amber-300/40 bg-gradient-to-r from-amber-500/25 via-rose-500/25 to-amber-500/25 px-5 py-2 text-xs font-semibold text-amber-50 transition-all hover:from-amber-500/35 hover:to-rose-500/35"
            >
              {t.actions.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
