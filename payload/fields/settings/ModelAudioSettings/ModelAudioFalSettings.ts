import { Field } from "payload/types";
import { FalSettingsFields } from "./FalSettingsFields";

export const ModelAudioFalSettings: Field = {
  type: "group",
  name: "ModelAudioFalSettings",
  label: "Settings",
  fields: FalSettingsFields, 
  admin: {
    condition: (data) => {
      console.log("data model coll..", data);
      return (
        data?.settings?.falaudiosettings &&
        data?.settings?.falaudiosettings?.length > 0
      );
    },
  },
};
