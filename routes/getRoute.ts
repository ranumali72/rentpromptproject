import { Rapp } from "@/server/payload-types";
import { getPayloadClient } from "../server/get-payload";
import express, { Request, Response } from "express";
import { userAgent } from "next/server";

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
      // console.log(
      //   `Filter key: ${key}, values:`,
      //   values,
      //   "Type:",
      //   typeof values
      // );

      if (!Array.isArray(values)) {
        values = [values];
      }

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
      } if (key === "price") {
        // Handle price filters for both free (0) and paid (greater than 0) products
        const isFreeSelected = values.includes(0) || values.includes("0");
        const isPaidSelected = values.includes("gt_0");
      
        if (isFreeSelected && isPaidSelected) {
          // Fetch both free and paid items (price 0 or greater than 0)
          parsedQueryOpts[key] = {
            or: [
              { equals: 0 },  
              { greater_than: 0 },  
            ],
          };
        } else if (isFreeSelected) {
          // Fetch only free items (price = 0)
          parsedQueryOpts[key] = {
            equals: 0,
          };
        } else if (isPaidSelected) {
          // Fetch only paid items (price > 0)
          parsedQueryOpts[key] = {
            greater_than: 0,
          };
        }
      }
      else if (key === "featured") {
        // Featured filter
        parsedQueryOpts[key] = {
          equals: true, // Show featured items
        };
      } else {
        parsedQueryOpts[key] = {
          in: values, // show items with matching values
        };
      }
    });
  }

  const page = cursor || 1;

  // Default sorting by creation date in descending order
  let sortingOption
  if(sort==="-likes"){
    sortingOption = "-likes"
  }

  if (sortingOption === "-likes") {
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
      sort: sortingOption,
      depth: 1,
      limit: 0, //// Fetch more items than needed to sort by likes later
      page,
    });


    let finalItems;
    // Sort by likes count if the sort is set to '-likes'
    finalItems = items.map((item: any) => ({
        //...item,
          id : item.id ,  
          length : item.length ,
          images : item.images , 
          likes_id : item.likes?.map((like : any) => like.id) ,  
          likes_length : item.likes?.length,
          //likes_user_id : item.likes?.user?.id ,  
          likes_user_id  :  item.likes?.map((like : any) => like.user.id) ,  
          category : item.category,
          isFeatured : item.isFeatured,
          price : item.price ,
          name : item.name , 
          slug:item.slug,
          description : item.description,
          user_id : item.user.id , 
          user_name : item?.user?.user_name , 
          user_email : item?.user?.email ,
          affiliated_with : item.affiliated_with ,
          likesCount: item.likes?.length || 0,
      }))
      .sort((a: any, b: any) => b.likesCount - a.likesCount)
      .slice(0, limit); // Limit to top items by likes

    return res.json({
      items: finalItems,
      nextPage: hasNextPage ? nextPage : null,
    });
  }
   else {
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
      sort,
      depth: 1,
      limit,
      page,
    });

    const Products = items.map((product: any) => ({
      id : product.id , 
      length : product.length ,
      images : product.images , 
      likes_id : product.likes?.map((like : any) => like.id) ,  
      likes_length : product.likes?.length,
      //likes_user_id : product.likes?.user?.id ,  
      likes_user_id  :  product.likes?.map((like : any) => like.user.id) ,  
      category : product.category,
      isFeatured : product.isFeatured,
      price : product.price ,
      name : product.name , 
      slug:product.slug,
      description : product.description,
      user_id : product.user.id , 
      user_name : product?.user?.user_name , 
      user_email : product?.user?.email ,
      affiliated_with : product.affiliated_with ,
    }));

    return res.json({
      items: Products,
      nextPage: hasNextPage ? nextPage : null,
    });
  }
};


const rapps = async (req: Request, res: Response) => {
  try {
    const { query, cursor } = req.body;
    const { sort, limit, filters, ...queryOpts } = query;

    const payload = await getPayloadClient();

    // Parsing and filtering logic
    const parsedQueryOpts: Record<string, any> = {};

    Object.entries(queryOpts).forEach(([key, value]) => {
      parsedQueryOpts[key] = { equals: value };
    });

    if (filters) {
      Object.entries(filters).forEach(([key, values]: [string, any]) => {
        if (key === "name") {
          parsedQueryOpts[key] = { contains: values[0] };
        } else if (key === "modeltype") {
          parsedQueryOpts["modelType"] = { in: values };
        } else if (key === "status") {
          parsedQueryOpts[key] = { equals: values[0] };
        } else {
          parsedQueryOpts[key] = { in: values };
        }
      });
    }

    const page = cursor || 1;


    // Determine sorting option
    let sortingOption;
    if(sort==="-likes"){
      sortingOption = "-likes"
    }

    if (sortingOption === "-likes") {
      const {
        docs: items,
        hasNextPage,
        nextPage,
      } = await payload.find({
        collection: "rapps",
        where: {
          status: { equals: "approved" },
          private: { equals: false },
          ...parsedQueryOpts,
        },
        sort: sortingOption,
        depth: 2,
        limit: 0, // Fetch more items than needed to sort by likes later
        page,
      });

      let finalItems = items
        .map((item: any) => ({
          //...item,         
          likes_id : item.likes?.map((like : any) => like.id) ,  
          //likes_user_id  :  item.likes?.user?.id ,  
          likes_user_id  :  item.likes?.map((like : any) => like.user.id) ,       
          likes_length : item.likes?.length ,            
          images: item.images,
          name: item.name,
          slug:item.slug,
          modelType: item.modelType,
          modelName : item.model.name , 
          affiliated_with:item.affiliated_with,
          id: item.id,
          description: item.description,
          price: item.price,
          totalCost: item.totalCost,
          creator: {
            user_name: item.creator.user_name,
            id: item.creator.id,
          },
          isFeatured: item.isFeatured,
          likesCount: item.likes?.length || 0,
        }))
        .sort((a: any, b: any) => b.likesCount - a.likesCount)
        .slice(0, limit); // Limit to top items by likes
      return res.json({
        items: finalItems,
        nextPage: hasNextPage ? nextPage : null,
      });
    } 
    
    
    else {
      const {
        docs: items,
        hasNextPage,
        nextPage,
      } = await payload.find({
        collection: "rapps",
        where: {
          status: { equals: "approved" },
          private: { equals: false },
          ...parsedQueryOpts,
        },
        sort,
        depth: 2,
        limit,
        page,
      });

      const Rapps = items.map((rapp: any) => ({
        //likes: rapp.likes,                          //with this we are getting whole user information there which we dont want
        likes_id :  rapp.likes?.map((like : any) => like.id) ,   
        // likes_user_id  :  rapp.likes?.user?.id ,
        likes_user_id  :  rapp.likes?.map((like : any) => like.user.id) ,         
        likes_length : rapp.likes?.length , 
        rating:rapp.rating,
        images: rapp.images,
        name: rapp.name,
        slug:rapp.slug,
        modelType: rapp.modelType,
        modelName : rapp.model.name, 
        id: rapp.id,
        description: rapp.description,
        price: rapp.price,
        affiliated_with:rapp.affiliated_with,
        totalCost: rapp.totalCost,
        creator: {
          user_name: rapp.creator.user_name,
          id: rapp.creator.id,
        },
        isFeatured: rapp.isFeatured,
      }));

      return res.json({
        items: Rapps,
        nextPage: hasNextPage ? nextPage : null,
      });
    }
  } catch (error) {
    console.error("Error fetching rapps:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const bounties = async (req: Request, res: Response) => {
  try {
    const payload = await getPayloadClient();

      const { docs: items } = await payload.find({
        collection: "bounties",
        where: {
          status: { in: ["approved", "completed"] },
        },
        depth: 3,
      });

      const Bounties = items.map((bounty: any) => ({
        id:bounty.id,
        title:bounty.title,
        slug:bounty.slug,
        content: bounty.content,
        estimatedPrice: bounty.estimatedPrice,
        completionDate: bounty.completionDate,
        isFeatured: bounty.isFeatured,
        type:bounty.bountyType,
        status: bounty.status,
        profileImage: bounty?.user.profileImage?.url,
        creator: bounty?.user?.user_name,
        applicants:bounty.applicants?.length,
        createdAt: bounty.createdAt
      })); 

      return res.status(200).json({
        data: Bounties,
      });
    }
  catch (error) {
    console.error("Error fetching :", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const Courses = async (req: Request, res: Response) => {
  try {
    const payload = await getPayloadClient();

      const { docs: items,} = await payload.find({
        collection: "courses",
        where: {
          status: { equals: "approved" },
        },
        depth: 2,
      });

      const Courses = items.map((course: any) => ({
        id:course.id,
        title:course.title,
        description : course.description,
        cost:course.cost, 
        level:course.level,
        time:course.time, 
        pdf:course.pdf.filename,
        type:course.type,
        isFeatured: course.isFeatured
      })); 

      return res.status(200).json({
        data: Courses,
      });
    }
  catch (error) {
    console.error("Error fetching :", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const Models = async (req: Request, res: Response) => {
  try {
    const payload = await getPayloadClient();

    // Fetch all models from the collection
    const { docs: items } = await payload.find({
      collection: "models",
      depth: 1,
    });

    const { type } = req.query as { type?: string }; // Extract type from the query

    // Filter items based on the type; include both text and vision if 'both' is requested
    const filteredItems = type === "both"
      ? items.filter((item) => item.type === "text" || item.type === "vision")
      : type 
        ? items.filter((item) => item.type === type)
        : items; // If no type is specified, return all items

    // Map filtered items to the desired structure
    const models = filteredItems.map((item: any) => ({
      id: item.id,
      name: item.name,
      provider: item.provider,
      description: item.description,
      cost: item.cost + item.commision,
      type: item.type,
    }));

    return res.status(200).json({
      data: models,
    });
  } catch (error) {
    console.error("Error fetching models:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const ModelsById = async (req: Request, res: Response) => {
  try {
    const payload = await getPayloadClient();

    const { id } = req.params; 
    const { type } = req.query;

    // console.log("Fetching model with ID:", id, "and type:", type);

    if (!id) {
      return res.status(400).json({ error: "Model ID parameter is required." });
    }

    if (!type) {
      return res.status(400).json({ error: "Type parameter is required." });
    }

    // Fetch the model by ID
    const model = await payload.findByID({
      collection: "models",
      id,
      depth: 2,
    });

    if (!model) {
      return res.status(404).json({ error: "Model not found." });
    }

    if (model.type !== type) {
      return res.status(400).json({ error: "Model type does not match." });
    }

    const modelData = {
      id: model.id,
      name: model.name,
      description: model.description,
      modelType: model.type,
      cost: model.cost,
      commission: model.commision,
      provider: model.provider,
      settings: model.settings,
      examples: model.examples,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
      ModelImageReplicateSettings: model.ModelImageReplicateSettings,
      enablePrompt: model.enablePrompt,
      imageinput: model.imageinput,
    };

    return res.status(200).json({
      data: modelData,
    });
  } catch (error) {
    console.error("Error fetching model by ID:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const Prompts = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const payload = await getPayloadClient();

      // const { docs: items,} = await payload.find({
      //   collection: "rapps",
      //   where: {
      //     status: { equals: "approved" },
      //   },
      //   depth: 2,
      // });
      
      const rapp= await payload.findByID({
        collection: "rapps",
        id,
        depth: 2,
      });
      
    const Prompts = {
       id: rapp.id , 
       promptcost : rapp.promptcost ,
       modelType : rapp.modelType ,
       prompt: rapp.prompt ,
       negativeprompt : rapp.negativeprompt ,
       systemprompt : rapp.systemprompt,
       getprompt : rapp.getprompt,
       textsettings : rapp.textreplicatesettings,
       imagesettings : rapp.imagereplicatesettings,
       promptpurchase : rapp.promptpurchase,
      //  promptpurchase_user_id : rapp?.promptpurchase?.map(purchase => purchase.user?.id).filter(id => id !== undefined),
    }; 

      return res.status(200).json({
        data: Prompts,
      });
    }
  catch (error) {
    console.error("Error fetching :", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

router.post("/products", products);
router.post("/rapps", rapps);
router.get("/bounties", bounties);
router.get("/courses", Courses);
router.get("/models", Models);
router.get("/models/:id", ModelsById);
router.get("/prompts/:id", Prompts);

export default router;
