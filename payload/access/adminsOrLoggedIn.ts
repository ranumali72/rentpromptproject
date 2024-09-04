import type { Access, AccessArgs } from "payload/config";
import { checkRoleAdmin } from "../collections/Users/checkRole";
import type { User } from "../../server/payload-types";

export const adminsOrLoggedIn: Access = ({ req }: AccessArgs<User>) => {
  if (checkRoleAdmin(req.user)) {
    return true;
  }

  return !!req.user;
};
