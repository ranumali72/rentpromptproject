import { Rapp } from "@/server/payload-types";
import { getPayloadClient } from "../server/get-payload";
import express, { Request, Response } from "express";

const router = express.Router();

const products = async (req: Request, res: Response) => {
  const { query, cursor } = req.body;
  const { sort, limit,filters, ...queryOpts } = query;

  const payload = await getPayloadClient();

  const parsedQueryOpts: Record<string, any> = {};

  Object.entries(queryOpts).forEach(([key, value]) => {
    if (key in products) { // Ensure key exists in schema
      parsedQueryOpts[key] = {
        equals: value,
      };
    } else {
      console.error(`Invalid query field: ${key}`);
    }
  });

  if (filters) {
    Object.entries(filters).forEach(([key, values]: [string, any]) => {
      if (key === "name") {
        parsedQueryOpts[key] = {
          contains: values[0],
        };
      } else if (key === "category") {
        parsedQueryOpts["category"] = {
          in: values,
        };
      } else if (key === "status") {
        parsedQueryOpts[key] = {
          equals: values[0],
        };
      } else {
        parsedQueryOpts[key] = {
          in: values,
        };
      }
    });
  }

  const page = cursor || 1;

  const {
    docs: items,
    hasNextPage,
    nextPage,
  } = await payload.find({
    collection: "products",
    where: {
      approvedForSale: {
        equals: "approved",
      },
      ...parsedQueryOpts,
    },
    sort:sort,
    depth: 1,
    limit,
    page,
  });

  return res.json({
    items,
    nextPage: hasNextPage ? nextPage : null,
  });
};

const rapps = async (req: Request, res: Response) => {
  const { query, cursor } = req.body;
  const { sort, limit, filters, ...queryOpts } = query;

  const payload = await getPayloadClient();

  const parsedQueryOpts: Record<string, any> = {};

  Object.entries(queryOpts).forEach(([key, value]) => {
    parsedQueryOpts[key] = {
      equals: value,
    };
  });

  if (filters) {
    Object.entries(filters).forEach(([key, values]: [string, any]) => {
      if (key === "name") {
        parsedQueryOpts[key] = {
          contains: values[0],
        };
      } else if (key === "modeltype") {
        parsedQueryOpts["modelType"] = {
          in: values,
        };
      } else if (key === "status") {
        parsedQueryOpts[key] = {
          equals: values[0],
        };
      } else {
        parsedQueryOpts[key] = {
          in: values,
        };
      }
    });
  }
  const page = cursor || 1;

  const {
    docs: items,
    hasNextPage,
    nextPage,
  } = await payload.find({
    collection: "rapps",
    where: {
      status: {
        equals: "approved",
      },
      private: {
        equals: false,
      },
      ...parsedQueryOpts,
    },
    sort: sort,
    depth: 2,
    limit,
    page,
  });
  const Rapps = items.map((rapp: any) => {
    return {
      likes: rapp.likes,
      images: rapp.images,
      name: rapp.name,
      modelType: rapp.modelType,
      id: rapp.id,
      description: rapp.description,
      price: rapp.price,
      totalCost: rapp.totalCost,
      creator:{
      user_name: rapp.creator.user_name,
      id: rapp.creator.id,
      }
    };
  });
  // console.log(Rapps,"Rapps");

  return res.json({
    items: Rapps,
    nextPage: hasNextPage ? nextPage : null,
  });
};

router.post("/products", products);
router.post("/rapps", rapps);

export default router;
