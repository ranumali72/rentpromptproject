import { PayloadRequest } from "payload/types";
import { PayloadHandler } from "payload/config";
import { Media, User } from "../../server/payload-types";

export const productDetail: PayloadHandler = async (
  req: PayloadRequest,
  res
) => {
  try {
    const { productId } = req.params;
    const { payload, user } = req;
    const loginUserId = user?.id;

    // console.log("endpoint productId:::::::::::::::", productId);
    // console.log("endpoint loginUserId:::::::::::::::", loginUserId);

    if (!loginUserId) {
      return res
        .status(404)
        .json({ success: false, message: "You have to loggedIn first" });
    }

    const product = await payload.findByID({
      collection: "products",
      id: productId,
      depth: 2,
    });

    console.log("product>>>>>>>>>>>>>>>>>>>", product);
    

    const productDetails = {
      product_type: product.product_type,
      slug: product.slug,
      name: product.name,
      description: product.description,
      price: product.price,
      images: product.images.map(img => (img.image as Media).url),
      affiliated_with: product.affiliated_with,
      needsApproval: product.needsApproval,
      listingCategory: product.listingCategory,
      product_files: (product.product_files as Media).url,
     };
  
    return res.status(200).json( {success: true, data: productDetails });

  } catch (error) {
    console.error("[InvalidAction]", error);
    return res.status(500).json({
      success: false,
      error: true,
      msg: `Error fetching product`,
    });
  }
};
