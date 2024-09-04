import type { Access } from "payload/types";
import { checkRoleAdmin } from "../checkRole";

const adminsAndUser: Access = ({ req: { user } }) => {
  if (user) {
    if (checkRoleAdmin(user)) {
      return true;
    }
    return {
      id: {
        equals: user.id,
      },
    };
  }

  return false;
};

export default adminsAndUser;
