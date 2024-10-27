import { Field } from "payload/types";
import { steps } from "./imageSettings/steps";
import { secondsTotal } from "./videoSettings/secondsTotal";
import { secondsStart } from "./videoSettings/secondsStart";

export const videofalsettings: Field = {
  type: "group",
  name: "imagereplicatesettings",
  label: "Settings",
  fields: [
    steps,
    secondsTotal,
    secondsStart,
  ],
  admin: {
    condition: (data) => {
      return data.modelType === "video";
    },
  },
};
