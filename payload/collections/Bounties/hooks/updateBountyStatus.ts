import type { BeforeChangeHook } from "payload/dist/collections/config/types";

export const updateBountyStatus: BeforeChangeHook = async ({
  data,
  originalDoc,
}) => {
  const now = new Date();

  const applyExpireDate = data.applyExpireDate
    ? new Date(data.applyExpireDate)
    : null;

  const completionDate = data.completionDate
    ? new Date(data.completionDate)
    : null;

  const currentStatus = originalDoc?.status;

  // 1. If completed date is in the past → completed
  if (
    (currentStatus === "approved" || currentStatus === "expired") &&
    completionDate &&
    completionDate < now
  ) {
    data.status = "completed";
    return data;
  }

  // 2. If it was completed but completion date is now in the future → expired (fallback)
  if (
    currentStatus === "completed" &&
    completionDate &&
    completionDate > now
  ) {
    data.status = "expired";
    return data;
  }

  // 3. If approved and applyExpireDate is in the past → expired
  if (
    currentStatus === "approved" &&
    applyExpireDate &&
    applyExpireDate < now
  ) {
    data.status = "expired";
    return data;
  }

  // 4. If expired but applyExpireDate is extended → approved
  if (
    currentStatus === "expired" &&
    applyExpireDate &&
    applyExpireDate > now
  ) {
    data.status = "approved";
    return data;
  }

  return data;
};
