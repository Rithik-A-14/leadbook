export const STAGES = {
  new: 'New',
  qualified: 'Qualified',
  proposal: 'Proposal',
  won: 'Won',
  lost: 'Lost',
};

export const PIPELINE_STAGES = [
  { id: 'new', label: 'New' },
  { id: 'qualified', label: 'Qualified' },
  { id: 'proposal', label: 'Proposal' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
];

export const PRIORITIES = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const SOURCES = {
  website: 'Website',
  referral: 'Referral',
  cold_call: 'Cold Call',
  email: 'Email',
  linkedin: 'LinkedIn',
  other: 'Other',
};

export const TASK_STATUSES = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export const PRIORITY_COLORS = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-rose-100 text-rose-700',
};

export const API_ROUTES = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    oauthCallback: (provider) => `/auth/oauth/${provider}/callback`,
    requestMagicLink: '/auth/magic-link',
    verifyMagicLink: '/auth/magic-link/verify',
  },
  leads: {
    list: '/leads',
    create: '/leads',
    detail: (id) => `/leads/${id}`,
    bulkDelete: '/leads/bulk',
    exportCsv: '/leads/export/csv',
  },
  contacts: {
    list: '/contacts',
    create: '/contacts',
    detail: (id) => `/contacts/${id}`,
  },
  deals: {
    list: '/deals',
    create: '/deals',
    pipeline: '/deals/pipeline',
    reorder: '/deals/reorder',
    detail: (id) => `/deals/${id}`,
  },
  tasks: {
    list: '/tasks',
    create: '/tasks',
    stats: '/tasks/stats',
    detail: (id) => `/tasks/${id}`,
  },
};

export const DEFAULT_LIMIT = 20;
