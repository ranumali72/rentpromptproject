import axios from "axios";
export const fetchRapp = async (id: string) => {
  try {
    const res = await axios.get(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/livepreview/${id}`
    );
    const pageRes = res.data;
    return pageRes;
  } catch (e: any) {
    console.log("Fetch Page error", e.message);
  }
};
