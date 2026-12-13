export const ROLES = Object.freeze({ USER: 'user', ADMIN: 'admin' });

/** Where each role lands after signing in. */
export const homeFor = (user) => (user?.role === ROLES.ADMIN ? '/admin' : '/dashboard');
