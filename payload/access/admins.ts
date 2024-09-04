import type { AccessArgs } from "payload/config";
import { checkRoleAdmin } from "../collections/Users/checkRole";
import type { User } from "../../server/payload-types";

type isAdmin = (args: AccessArgs<unknown, User>) => boolean;

export const admins: isAdmin = ({ req: { user } }) =>
  user ? checkRoleAdmin(user) : false;
