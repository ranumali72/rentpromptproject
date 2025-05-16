import type { BeforeChangeHook } from "payload/dist/collections/config/types";

export const setCompletedStatus: BeforeChangeHook = async ({
  data,
}) => {
    const now = new Date();
    const completionDate = new Date(data.completionDate);

    if (
      (data.status === "approved" || data.status === "expired") &&
      completionDate < now
    ) {
      data.status = "completed";
    }

  return data;
};
