import type { User } from "../../../server/payload-types";

export const checkRoleAdmin = (user: User): boolean => {
  if (user && user.role === "admin") return true;

  return false; // or handle the case when user is not authenticated
};
