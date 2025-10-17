export async function fetchProductDataBySlug(slug: string) {
  const response = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/products/productbyslug/${encodeURIComponent(slug)}`,
    {
      method: "GET",
    }
  );
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Product not found");
    }
    throw new Error("API fetch failed");
  }

  const data = await response.json();
  const product = data.data; // Payload-style response: { docs: [...] }

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
}
