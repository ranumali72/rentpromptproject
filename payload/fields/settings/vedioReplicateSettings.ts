import { Field } from "payload/types";
import { steps } from "./ModelVideoSettings/steps";
import { cnf } from "./ModelVideoSettings/cnf";
import { target_size } from "./ModelVideoSettings/target_size";

export const vedioReplicateSettings: Field = {
  type: "group",
  name: "vedioreplicatesettings",
  label: "Settings",
  fields: [
    steps,
    cnf,
   // length,
    target_size,
    //aspect_ratio,
  ]
  ,
  admin: {
    condition: (data) => {
      return data.modelType === "vedio";
    },
  },
};
