import { Field } from "payload/types";
import { FalSettingsFields } from "./FalSettingsFields";

export const ModelVideoFalSettings: Field = {
  type: "group",
  name: "ModelVideoFalSettings",
  label: "Settings",
  fields: FalSettingsFields, 
  admin: {
    condition: (data) => {
      console.log("data model coll..", data);
      return (
        data?.settings?.falvideosettings &&
        data?.settings?.falvideosettings?.length > 0
      );
    },
  },
};
