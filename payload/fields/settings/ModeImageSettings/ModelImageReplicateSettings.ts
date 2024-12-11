import { Field } from "payload/types";
import {
  ReplicateSettingsFields,
} from "./ReplicateSettingsFields";

export const ModelImageReplicateSettings: Field = {
  type: "group",
  name: "ModelImageReplicateSettings",
  label: "Settings",
  fields: ReplicateSettingsFields, 
  admin: {
    condition: (data) => {
      // console.log("data model coll..", data);
      return (
        data?.settings?.replicateimagesettings &&
        data?.settings?.replicateimagesettings?.length > 0
      );
    },
  },
};
