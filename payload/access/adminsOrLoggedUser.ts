import { checkRoleAdmin } from "../collections/Users/checkRole";
import { FieldAccess } from "payload/types";

export const adminsOrLoggedUser: FieldAccess = ({ req: { user } }) => {
  if (checkRoleAdmin(user)) {
    return true;
  }

  return !!user;
};
