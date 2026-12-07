/**
 * Centralized role & permission helpers for Staff and Admin sessions.
 * Reads `token`, `user`, and `rolesAndPermission` stored in localStorage at login.
 */

const MODULE_ALIASES = {
  'sub-categories': ['sub-categories', 'sub categories', 'subcategories'],
  'sub categories': ['sub-categories', 'sub categories', 'subcategories'],
  'speacifications value': ['speacifications value', 'specifications values', 'specification values'],
  'specifications values': ['speacifications value', 'specifications values', 'specification values'],
  'customers/buyers': ['customers', 'customers/buyers'],
  customers: ['customers', 'customers/buyers'],
};

const safeJsonParse = (raw, fallback) => {
  if (!raw || raw === 'undefined' || raw === 'null') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

/**
 * Decode JWT payload without external dependencies to read `userType`.
 */
export const getTokenPayload = () => {
  const token = localStorage.getItem('token');
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

export const getCurrentUser = () => safeJsonParse(localStorage.getItem('user'), null);

export const getStoredPermissions = () => {
  const parsed = safeJsonParse(localStorage.getItem('rolesAndPermission'), []);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.rolesAndPermission)) return parsed.rolesAndPermission;
  return [];
};

/**
 * Returns true for Admin users (full unrestricted access).
 * Returns false for Staff users so `rolesAndPermission` is enforced.
 */
export const isSuperAdmin = () => {
  const payload = getTokenPayload();
  const user = getCurrentUser();
  const userType = (payload?.userType || user?.userType || '').toLowerCase();

  if (userType === 'admin') return true;
  if (userType === 'staff') return false;
  if ((user?.department || '').toLowerCase() === 'staff') return false;

  const perms = getStoredPermissions();
  return !Array.isArray(perms) || perms.length === 0;
};

const findModuleEntry = (moduleName) => {
  if (!moduleName) return null;
  const key = moduleName.trim().toLowerCase();
  const candidates = MODULE_ALIASES[key] || [key];
  const perms = getStoredPermissions();

  return (
    perms.find((item) => {
      const mod = (item?.module || '').trim().toLowerCase();
      return candidates.includes(mod);
    }) || null
  );
};

/**
 * Check if the logged-in user has permission for a module & action ('view' | 'add' | 'edit' | 'delete').
 */
export const hasPermission = (moduleName, action = 'view') => {
  if (!moduleName) return true;
  if (isSuperAdmin()) return true;

  const entry = findModuleEntry(moduleName);
  if (!entry) return false;

  const normalizedAction = action.toLowerCase();
  return Boolean(entry[normalizedAction]);
};

export const canViewModule = (moduleName) => hasPermission(moduleName, 'view');

export const ROUTE_DEFAULT_CANDIDATES = [
  { path: '/dashboards/modern', module: 'Dashboard' },
  { path: '/roles', module: 'Roles' },
  { path: '/departments', module: 'Departments' },
  { path: '/staff', module: 'Staff' },
  { path: '/categories', module: 'Categories' },
  { path: '/subcategories', module: 'Sub-Categories' },
  { path: '/brands', module: 'Brands' },
  { path: '/all-products', module: 'Products' },
  { path: '/specifications', module: 'Specifications' },
  { path: '/specifications-values', module: 'Speacifications Value' },
  { path: '/customers', module: 'Customers' },
  { path: '/sellers', module: 'Sellers' },
  { path: '/orders', module: 'Orders' },
  { path: '/notifications', module: 'Notifications' },
  { path: '/banners', module: 'Banners' },
  { path: '/tickets', module: 'Support Tickets' },
  { path: '/contact-us', module: 'Contact Us' },
];

/**
 * Returns the first route path the current user is allowed to view.
 */
export const getFirstAllowedRoute = () => {
  if (isSuperAdmin()) return '/dashboards/modern';
  const match = ROUTE_DEFAULT_CANDIDATES.find((item) => canViewModule(item.module));
  return match ? match.path : '/profile';
};
