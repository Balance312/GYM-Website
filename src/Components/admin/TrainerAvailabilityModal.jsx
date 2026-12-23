import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import Select from '../ui/Select';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import FeedbackBanner from '../common/FeedbackBanner';
import { ApiError } from '../../services/api';
import { addAvailability, deleteAvailability, listAvailability } from '../../services/availabilityService';
import { WEEKDAYS } from '../../utils/constants';

const EMPTY_FORM = { dayOfWeek: '', startTime: '', endTime: '' };

function TrainerAvailabilityModal({ open, trainer, onClose }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    if (!open || !trainer?.id) return undefined;
    let active = true;

    listAvailability(trainer.id).then(
      (data) => {
        if (!active) return;
        setEntries(data);
        setLoading(false);
      },
      (requestError) => {
        if (!active) return;
        setListError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Availability could not be loaded.',
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, [open, trainer?.id, reloadKey]);

  function handleClose() {
    setForm(EMPTY_FORM);
    setFormError('');
    setListError('');
    setLoading(true);
    onClose();
  }

  function refresh() {
    setLoading(true);
    setListError('');
    setReloadKey((key) => key + 1);
  }

  async function handleAdd(event) {
    event.preventDefault();
    setFormError('');

    if (!form.dayOfWeek) {
      setFormError('Choose a day of the week.');
      return;
    }
    if (!form.startTime || !form.endTime) {
      setFormError('Enter both a start and an end time.');
      return;
    }
    if (form.startTime >= form.endTime) {
      setFormError('The start time must be before the end time.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addAvailability(trainer.id, form);
      setForm(EMPTY_FORM);
      refresh();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The availability could not be added. Try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(entry) {
    setPendingId(entry.id);
    setFormError('');
    try {
      await deleteAvailability(trainer.id, entry.id);
      refresh();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The availability could not be removed. Try again.',
      );
    } finally {
      setPendingId(null);
    }
  }

  const dayOrder = new Map(WEEKDAYS.map((day, index) => [day.value, index]));
  const sorted = [...entries].sort((a, b) => {
    const dayDiff = (dayOrder.get(a.dayOfWeek) ?? 99) - (dayOrder.get(b.dayOfWeek) ?? 99);
    return dayDiff !== 0 ? dayDiff : a.startTime.localeCompare(b.startTime);
  });

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`Working hours · ${trainer ? `${trainer.firstName} ${trainer.lastName}` : ''}`}
      description="Members can only book inside these periods, and the system rejects bookings outside them."
      footer={
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
      }
    >
      <div className="space-y-5">
        {listError && <FeedbackBanner variant="error">{listError}</FeedbackBanner>}

        {loading ? (
          <p className="text-sm text-text-muted" role="status">
            Loading availability…
          </p>
        ) : sorted.length === 0 ? (
          <p className="text-sm text-text-muted">
            No working hours are set yet. Add the first period below.
          </p>
        ) : (
          <ul className="divide-y divide-line-subtle">
            {sorted.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-text-high">
                    {WEEKDAYS.find((day) => day.value === entry.dayOfWeek)?.label ??
                      entry.dayOfWeek}
                  </p>
                  <p className="font-mono text-xs text-text-muted">
                    {`${entry.startTime} – ${entry.endTime}`}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="border-danger/50 text-danger hover:border-danger hover:text-danger"
                  isLoading={pendingId === entry.id}
                  disabled={pendingId !== null}
                  onClick={() => handleDelete(entry)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleAdd} noValidate className="space-y-4">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
            Add a period
          </p>

          {formError && <FeedbackBanner variant="error">{formError}</FeedbackBanner>}

          <Select
            label="Day"
            value={form.dayOfWeek}
            onChange={(event) => {
              setForm((previous) => ({ ...previous, dayOfWeek: event.target.value }));
              setFormError('');
            }}
            disabled={isSubmitting}
            required
          >
            <option value="">Select a day…</option>
            {WEEKDAYS.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Start time"
              type="time"
              value={form.startTime}
              onChange={(event) => {
                setForm((previous) => ({ ...previous, startTime: event.target.value }));
                setFormError('');
              }}
              disabled={isSubmitting}
              required
            />
            <Input
              label="End time"
              type="time"
              value={form.endTime}
              onChange={(event) => {
                setForm((previous) => ({ ...previous, endTime: event.target.value }));
                setFormError('');
              }}
              disabled={isSubmitting}
              required
            />
          </div>

          <Button type="submit" isLoading={isSubmitting} className="w-full">
            <Plus className="size-4" aria-hidden="true" />
            {isSubmitting ? 'Adding…' : 'Add availability'}
          </Button>
        </form>
      </div>
    </Modal>
  );
}

export default TrainerAvailabilityModal;
