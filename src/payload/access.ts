import type { Access } from 'payload';

export const isAuthenticated: Access = ({ req }) => Boolean(req.user);

export const publicReadAdminWrite = {
  read: (): boolean => true,
  create: isAuthenticated,
  update: isAuthenticated,
  delete: isAuthenticated,
};

export const adminOnly = {
  read: isAuthenticated,
  create: isAuthenticated,
  update: isAuthenticated,
  delete: isAuthenticated,
};
