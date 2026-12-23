const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const WEEKDAY_FORMAT = new Intl.DateTimeFormat('en-GB', { weekday: 'long' });

const AMOUNT_FORMAT = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function parseDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value) {
  const date = parseDateTime(value);
  return date ? DATE_FORMAT.format(date) : '—';
}

export function formatDateTime(value) {
  const date = parseDateTime(value);
  return date ? DATE_TIME_FORMAT.format(date) : '—';
}

export function formatTime(value) {
  const date = parseDateTime(value);
  return date ? TIME_FORMAT.format(date) : '—';
}

export function formatWeekday(value) {
  const date = parseDateTime(value);
  return date ? WEEKDAY_FORMAT.format(date) : '—';
}

export function formatAmount(value) {
  if (value === null || value === undefined || value === '') return '—';
  const amount = Number(value);
  return Number.isNaN(amount) ? '—' : AMOUNT_FORMAT.format(amount);
}

export function formatCount(value) {
  const count = Number(value);
  return Number.isNaN(count) ? '0' : new Intl.NumberFormat('en-US').format(count);
}

export function initials(fullName) {
  return (fullName || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function toDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toLocalInputValue(value) {
  const date = parseDateTime(value);
  if (!date) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}T${hours}:${minutes}`;
}

export function toIsoLocal(dateTimeValue) {
  if (!dateTimeValue) return '';
  return dateTimeValue.length === 16 ? `${dateTimeValue}:00` : dateTimeValue;
}

export function addMinutesToIso(dateTimeValue, minutes) {
  const date = parseDateTime(dateTimeValue);
  if (!date) return '';
  date.setMinutes(date.getMinutes() + minutes);
  return toLocalInputValue(date);
}

export function isBeforeNow(dateTimeValue) {
  const date = parseDateTime(dateTimeValue);
  return date ? date.getTime() <= Date.now() : false;
}

export function isWithinCancellationWindow(dateTimeValue, hours) {
  const date = parseDateTime(dateTimeValue);
  if (!date) return false;
  return date.getTime() - Date.now() <= hours * 60 * 60 * 1000;
}

export function isToday(dateTimeValue) {
  const date = parseDateTime(dateTimeValue);
  return date ? toDateString(date) === toDateString() : false;
}

export function isFuture(dateTimeValue) {
  const date = parseDateTime(dateTimeValue);
  return date ? date.getTime() > Date.now() : false;
}

export function cx(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function pageParams(page, size, sort) {
  const params = { page, size };
  if (sort) params.sort = sort;
  return params;
}
