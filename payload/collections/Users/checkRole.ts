import type { User } from '../../../server/payload-types'

export const checkRole = ( user: User): boolean => {
  if (user && user.role === "admin") return true;

  return false; // or handle the case when user is not authenticated
};

