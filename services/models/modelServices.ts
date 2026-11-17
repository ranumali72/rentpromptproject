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

/**
 * Server-component variant: a network error or a non-JSON reply (an edge 502/504 page) comes back as `null`
 * instead of throwing, so the page renders with no `initialModel` and the client loads the model itself
 * rather than the whole request ending in a 500. Not for client code, which relies on the throw.
 */
export const fetchModelBySlugForPage = async (slug: any) => {
  try {
    return await fetchModelBySlug(slug);
  } catch (err) {
    console.error("fetchModelBySlug failed during server render:", (err as Error)?.message);
    return null;
  }
};
