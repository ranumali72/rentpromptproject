import axios from "axios";
export const fetchBlog = async (id: string) => {
  try {
    const res = await axios.get(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/livepreview/${id}`

    );
    const pageRes = res.data;
    return pageRes;
  } catch (e: any) {
    console.log("Fetch blog page error", e.message);
  }
};
