import { Field } from "payload/types";
import { FalSettingsFields, secondsStartGroup, secondsTotalGroup, stepsGroup } from "./FalSettingsFields";

export const ModelAudioFalSettings: Field = {
  type: "group",
  name: "ModelAudioFalSettings",
  label: "Settings",
  fields:  FalSettingsFields,
     
  // admin: {
  //   condition: (data) => {
  //    console.log("data in model audio fal settings >>> ", data);
  //     return (
  //       data?.settings?.falaudiosettings &&
  //       data?.settings?.falaudiosettings?.length > 0
  //     );
  //   },
  // },
  admin: {
    condition: (data) => {
       return data.modelType === "audio";
    },
  },
};
