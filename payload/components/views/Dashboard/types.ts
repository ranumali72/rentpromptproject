import {
  SanitizedCollectionConfig,
  SanitizedGlobalConfig,
} from "payload/types.js";
import { User } from "../../../../server/payload-types.js";

export type Props = {
  collections: SanitizedCollectionConfig[];
  globals: SanitizedGlobalConfig[];
  permissions: Permissions;
  user: User;
};
