export const fetchPages = async (): Promise<[]> => {
  try {
    const pageRes: { docs: [] } = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/api/pages?depth=0&limit=100`
    ).then((res) => res.json());

    return pageRes?.docs ?? [];
  } catch (error) {
    console.error("Error fetching pages:", error);
  }
};

