import axios from "axios";
export const fetchModel = async (id: string) => {
  try {
    const res = await axios.get(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/livepreview/${id}`
    );
    const pageRes = res.data;
    return pageRes;
  } catch (e: any) {
    console.log("Fetch model page error", e.message);
  }
};
