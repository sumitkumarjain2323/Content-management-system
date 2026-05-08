// File validation constants
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif'];
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

// Pagination constants
export const MAX_PAGE_SIZE = 50;

// Scheduling status constants
export const SCHEDULING_STATUS = {
  SCHEDULED: 'Scheduled',
  ACTIVE: 'Active',
  EXPIRED: 'Expired',
};

// Approval status constants
export const APPROVAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

// User roles
export const USER_ROLES = {
  TEACHER: 'teacher',
  PRINCIPAL: 'principal',
};
