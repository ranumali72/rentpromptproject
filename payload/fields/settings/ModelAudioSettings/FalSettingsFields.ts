import { Field } from "payload/types";

// Define the group for each numeric field with its min and max values
export const stepsGroup: Field = {
  type: "group",
  name: "steps_group",
  label: "Steps Settings",
  // admin: {
  //   condition: (data) =>
  //     data?.settings?.falaudiosettings?.includes("steps"),
  // },
  fields: [
    {
      type: "number",
      name: "steps",
      label: "Steps",
      defaultValue: 100,
      required: true,
    },
    {
      type: "number",
      name: "steps_min",
      label: "Steps Minimum",
      defaultValue: 1,
      required: true,
    },
    {
      type: "number",
      name: "steps_max",
      label: "Steps Maximum",
      defaultValue: 100,
      required: true,
    },
  ],
};

export const secondsStartGroup: Field = {
  type: "group",
  name: "seconds_start_group",
  label: "Seconds start Settings",
  // admin: {
  //   condition: (data) =>
  //     data?.settings?.falaudiosettings?.includes("seconds_start"),
  // },
  fields: [
    {
      type: "number",
      name: "seconds_start",
      label: "Seconds Start",
      defaultValue: 0,
      required: false,
    },
    {
      type: "number",
      name: "seconds_start_min",
      label: "Seconds start Minimum",
      defaultValue: 0,
      required: false,
    },
    {
      type: "number",
      name: "seconds_start_max",
      label: "Seconds start Maximum",
      defaultValue: 0,
      required: false,
    },
  ],
};
export const secondsTotalGroup: Field = {
  type: "group",
  name: "seconds_total_group",
  label: "Seconds Total Settings",
  // admin: {
  //   condition: (data) =>
  //     data?.settings?.falaudiosettings?.includes("seconds_total"),
  // },
  fields: [
    {
      type: "number",
      name: "seconds_total",
      label: "Seconds total",
      defaultValue: 30,
      required: false,
    },
    {
      type: "number",
      name: "seconds_total_min",
      label: "Seconds total Minimum",
      defaultValue: 0,
      required: false,
    },
    {
      type: "number",
      name: "seconds_total_max",
      label: "Seconds total Maximum",
      defaultValue: 100,
      required: false,
    },
  ],
};

// Export all groups as an array
export const FalSettingsFields: Field[] = [
  stepsGroup,
  secondsStartGroup,
  secondsTotalGroup,
];
