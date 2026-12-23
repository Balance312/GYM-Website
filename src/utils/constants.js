export const ROLES = {
  ADMIN: 'ADMIN',
  TRAINER: 'TRAINER',
  MEMBER: 'MEMBER',
};

export const ROLE_HOME = {
  ADMIN: '/admin',
  TRAINER: '/trainer',
  MEMBER: '/member',
};

export const ROLE_ACCESS = {
  ADMIN: ['ADMIN'],
  TRAINER: ['TRAINER'],
  MEMBER: ['MEMBER'],
};

export const SESSION_STATUS = {
  SCHEDULED: { label: 'Scheduled', tone: 'info' },
  CONFIRMED: { label: 'Confirmed', tone: 'success' },
  COMPLETED: { label: 'Completed', tone: 'neutral' },
  CANCELLED: { label: 'Cancelled', tone: 'danger' },
  NO_SHOW: { label: 'No-show', tone: 'warning' },
};

export const MEMBERSHIP_STATUS = {
  ACTIVE: { label: 'Active', tone: 'success' },
  UPCOMING: { label: 'Upcoming', tone: 'info' },
  EXPIRED: { label: 'Expired', tone: 'neutral' },
};

export const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
];

export const WEEKDAYS = [
  { value: 'MONDAY', label: 'Monday' },
  { value: 'TUESDAY', label: 'Tuesday' },
  { value: 'WEDNESDAY', label: 'Wednesday' },
  { value: 'THURSDAY', label: 'Thursday' },
  { value: 'FRIDAY', label: 'Friday' },
  { value: 'SATURDAY', label: 'Saturday' },
  { value: 'SUNDAY', label: 'Sunday' },
];

export const SESSION_SORT_OPTIONS = [
  { value: 'startTime,asc', label: 'Start time (earliest first)' },
  { value: 'startTime,desc', label: 'Start time (latest first)' },
  { value: 'createdAt,desc', label: 'Recently created' },
  { value: 'status,asc', label: 'Status' },
];

export const MEMBER_SORT_OPTIONS = [
  { value: 'name,asc', label: 'Name (A to Z)' },
  { value: 'name,desc', label: 'Name (Z to A)' },
  { value: 'createdAt,desc', label: 'Recently registered' },
  { value: 'email,asc', label: 'Email' },
];

export const TRAINER_SORT_OPTIONS = [
  { value: 'name,asc', label: 'Name (A to Z)' },
  { value: 'name,desc', label: 'Name (Z to A)' },
  { value: 'experience,desc', label: 'Most experienced' },
  { value: 'sessionFee,asc', label: 'Lowest session fee' },
  { value: 'sessionFee,desc', label: 'Highest session fee' },
];

export const CANCELLATION_WINDOW_HOURS = 2;

export const SESSION_DURATION_MINUTES = 60;
