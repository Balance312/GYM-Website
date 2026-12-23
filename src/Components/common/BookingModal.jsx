import { useEffect, useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Modal from '../ui/Modal';
import FeedbackBanner from './FeedbackBanner';
import { ApiError } from '../../services/api';
import { bookSession, getAvailableSlots } from '../../services/sessionService';
import { listTrainers } from '../../services/trainerService';
import { listMembers } from '../../services/memberService';
import { addMinutesToIso, formatTime, formatWeekday, formatDate, toDateString } from '../../utils/helpers';
import { SESSION_DURATION_MINUTES } from '../../utils/constants';

function BookingModal({ open, onClose, onBooked, requireMemberSelection = false }) {
  const [trainerList, setTrainerList] = useState(null);
  const [memberList, setMemberList] = useState(null);
  const [selectedTrainerId, setSelectedTrainerId] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [date, setDate] = useState(toDateString());
  const [slotResult, setSlotResult] = useState({ key: '', list: [], error: '' });
  const [selectedSlot, setSelectedSlot] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;

    const trainerRequest = listTrainers({ page: 0, size: 100, sort: 'name,asc' });
    const memberRequest = requireMemberSelection
      ? listMembers({ page: 0, size: 100, sort: 'name,asc' })
      : Promise.resolve(null);

    Promise.all([trainerRequest, memberRequest]).then(
      ([trainerData, memberData]) => {
        if (!active) return;
        setTrainerList((trainerData?.content ?? []).filter((trainer) => trainer.active));
        if (memberData) setMemberList(memberData.content.filter((member) => member.active));
      },
      () => {
        if (!active) return;
        setTrainerList([]);
        setMemberList([]);
      },
    );

    return () => {
      active = false;
    };
  }, [open, requireMemberSelection]);

  const slotRequestKey = selectedTrainerId && date ? `${selectedTrainerId}|${date}` : '';
  const slots = slotResult.key === slotRequestKey ? slotResult.list : [];
  const slotsError = slotResult.key === slotRequestKey ? slotResult.error : '';
  const isLoadingSlots = Boolean(slotRequestKey) && slotResult.key !== slotRequestKey;

  useEffect(() => {
    if (!open || !slotRequestKey) return undefined;
    let active = true;

    getAvailableSlots(selectedTrainerId, date).then(
      (data) => {
        if (active) setSlotResult({ key: slotRequestKey, list: data, error: '' });
      },
      (requestError) => {
        if (active) {
          setSlotResult({
            key: slotRequestKey,
            list: [],
            error:
              requestError instanceof ApiError
                ? requestError.message
                : 'Could not load available slots.',
          });
        }
      },
    );

    return () => {
      active = false;
    };
  }, [open, slotRequestKey, selectedTrainerId, date]);

  function reset() {
    setSelectedTrainerId('');
    setSelectedMemberId('');
    setDate(toDateString());
    setSelectedSlot('');
    setError('');
    setIsSubmitting(false);
  }

  function handleClose() {
    if (isSubmitting) return;
    reset();
    onClose();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!selectedTrainerId) {
      setError('Choose a trainer.');
      return;
    }
    if (requireMemberSelection && !selectedMemberId) {
      setError('Choose a member.');
      return;
    }
    if (!selectedSlot || !slots.some((slot) => slot.startTime === selectedSlot)) {
      setError('Choose an available time slot.');
      return;
    }

    const payload = {
      trainerId: Number(selectedTrainerId),
      startTime: selectedSlot,
      endTime: addMinutesToIso(selectedSlot, SESSION_DURATION_MINUTES),
    };

    setIsSubmitting(true);
    try {
      const booked = await bookSession(
        requireMemberSelection ? { ...payload, memberId: Number(selectedMemberId) } : payload,
      );
      reset();
      onBooked(booked);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'The booking request was interrupted. Try again.',
      );
      setIsSubmitting(false);
    }
  }

  const slotEndTime = selectedSlot
    ? formatTime(addMinutesToIso(selectedSlot, SESSION_DURATION_MINUTES))
    : '';

  const trainers = trainerList ?? [];
  const members = memberList ?? [];
  const isLoadingTrainers = trainerList === null;
  const isLoadingMembers = memberList === null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Book a session"
      description={`Sessions run for ${SESSION_DURATION_MINUTES} minutes inside the trainer's declared working hours.`}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button form="booking-form" type="submit" isLoading={isSubmitting}>
            {isSubmitting ? 'Booking…' : 'Book session'}
          </Button>
        </>
      }
    >
      <form id="booking-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && <FeedbackBanner variant="error">{error}</FeedbackBanner>}

        {requireMemberSelection && (
          <Select
            label="Member"
            value={selectedMemberId}
            onChange={(event) => setSelectedMemberId(event.target.value)}
            disabled={isSubmitting || isLoadingMembers}
            required
          >
            <option value="">
              {isLoadingMembers
                ? 'Loading members…'
                : members.length > 0
                  ? 'Select a member…'
                  : 'No active members found'}
            </option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {`${member.firstName} ${member.lastName}`}
              </option>
            ))}
          </Select>
        )}

        <Select
          label="Trainer"
          value={selectedTrainerId}
          onChange={(event) => {
            setSelectedTrainerId(event.target.value);
            setSelectedSlot('');
          }}
          disabled={isSubmitting || isLoadingTrainers}
          required
        >
          <option value="">
            {isLoadingTrainers
              ? 'Loading trainers…'
              : trainers.length > 0
                ? 'Select a trainer…'
                : 'No active trainers found'}
          </option>
          {trainers.map((trainer) => (
            <option key={trainer.id} value={trainer.id}>
              {`${trainer.firstName} ${trainer.lastName}${
                trainer.specializationName ? ` — ${trainer.specializationName}` : ''
              }`}
            </option>
          ))}
        </Select>

        <Input
          label="Date"
          type="date"
          min={toDateString()}
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            setSelectedSlot('');
          }}
          disabled={isSubmitting}
          required
        />

        {slotsError && <FeedbackBanner variant="error">{slotsError}</FeedbackBanner>}

        {selectedTrainerId && date && !slotsError && (
          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-text-default">
              Available slots
            </legend>

            {isLoadingSlots ? (
              <p className="text-sm text-text-muted" role="status">
                Loading available times…
              </p>
            ) : slots.length === 0 ? (
              <p className="rounded border border-line-default bg-surface-card-low px-3 py-3 text-sm text-text-muted">
                No free slots for {formatWeekday(`${date}T09:00:00`)} {formatDate(`${date}T09:00:00`)}.
                Try another date.
              </p>
            ) : (
              <div className="max-h-56 overflow-y-auto rounded border border-line-default bg-surface-card-low p-2">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {slots.map((slot) => (
                    <label
                      key={slot.startTime}
                      className={[
                        'flex cursor-pointer items-center justify-center rounded border px-2 py-2 font-mono text-xs transition-colors',
                        selectedSlot === slot.startTime
                          ? 'border-line-accent bg-primary-dim text-primary'
                          : 'border-line-default text-text-default hover:border-line-strong',
                      ].join(' ')}
                    >
                      <input
                        type="radio"
                        name="booking-slot"
                        className="sr-only"
                        value={slot.startTime}
                        checked={selectedSlot === slot.startTime}
                        onChange={() => setSelectedSlot(slot.startTime)}
                        disabled={isSubmitting}
                      />
                      {formatTime(slot.startTime)}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </fieldset>
        )}

        {selectedSlot && (
          <p className="font-mono text-xs text-text-muted">
            {`${formatDate(selectedSlot)} · ${formatTime(selectedSlot)} – ${slotEndTime}`}
          </p>
        )}
      </form>
    </Modal>
  );
}

export default BookingModal;
