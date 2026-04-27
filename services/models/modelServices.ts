// fetch with there type
export const fetchModelsByType = async (type: string, page = 1, limit = 0) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?type=${type}&page=${page}&limit=${limit}`,
    { cache: "no-store" }
  );
  const data = await res.json();
  if (!res.ok) {
    console.log("failed get models");
  }
  return data;
};

// fetch model by slug
export const fetchModelBySlug = async (slug: any) => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getBySlug/${encodeURIComponent(
      slug,
    )}`,
    { cache: "no-store" }
  );

  if (!res.ok) {
    {
      console.log("model not found");
    }
  }

  const data = await res.json();
  return data; // contains { data, message, etc. }
};
