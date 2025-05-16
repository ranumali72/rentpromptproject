import type { BeforeChangeHook } from "payload/dist/collections/config/types";

export const setExpiredStatus: BeforeChangeHook = async ({
  data,
}) => {
    const now = new Date();
    const applyExpireDate = new Date(data.applyExpireDate);
  
    if (
        data.status === "approved" &&
        applyExpireDate < now
    ) {
        data.status = "expired";
    }
  
    return data;
};
