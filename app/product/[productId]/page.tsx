import AddToCartButton from "@/components/AddToCartButton";
import ImageSlider from "@/components/ImageSlider";
import MaxWidthWrapper from "@/components/MaxWidthWrapper";
import ProductReel from "@/components/ProductReel";
import { PRODUCT_CATEGORIES } from "@/constants";
import { getPayloadClient } from "@/server/get-payload";
import { formatPrice } from "@/lib/utils";
import { Check, Star, Play, Heart, Eye } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import ImageSliderRent from "@/components/ImageSliderRent";
import Image from "next/image";
import userIcon from "@/media/6c4457344663501.647c92db82cef-1.jpg";
import BuyNowProductWrapper from "@/components/BuyNowProductWrapper";
import coinImage from '../../../public/img/coin-png.png';
import { Product, User } from "@/server/payload-types";


interface PageProps {
  params: {
    productId: string;
  };
 
}

const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "Products", href: "/products" },
];


const productRatings = [
  {
    number: "5.0",
    icon: Star,
    name: "1 reviews",
  },
  {
    number: "1",
    icon: Play,
    name: "Uses",
  },
  {
    number: "1",
    icon: Heart,
    name: "Favorites",
  },
  {
    number: "42",
    icon: Eye,
    name: "Views",
  },
];



export const Page = async ({ params }: PageProps ) => {
  const { productId } = params;

  const payload = await getPayloadClient();
  
  const { docs: products } = await payload.find({
    collection: "products",
    limit: 1,
    where: {
      id: {
        equals: productId,
      },
      approvedForSale: {
        equals: "approved",
      },
    },
  });

  const [product] = products as Product[]; // Typecasting the product to Product

  if (!product) return notFound();


  const label = PRODUCT_CATEGORIES.find(
    ({ value }) => value === product.category
  )?.label;

  const validUrls = product?.images
    .map(({ image }) => (typeof image === "string" ? image : image.url))
    .filter(Boolean) as string[];

  const type = product.product_type;

  const user = product.user;
  const userName = user && typeof user !== 'string' ? user.email.split('@')[0] : 'Unknown User'; // Example of extracting username from email
  const userId = user && typeof user !== 'string' ? user.id : undefined;

  // const isLiked = product.likes.includes(userID);
  const likes = (product.likes as string[]).length;



  return (
    <MaxWidthWrapper>
      <div className="bg-background pt-4 mb-24">
        <ol className="flex items-center space-x-2">
          {BREADCRUMBS.map((breadcrumb, i) => (
            <li key={breadcrumb.href}>
              <div className="flex items-center text-sm">
                <Link
                  href={breadcrumb.href}
                  className="font-medium text-sm text-gray-400 hover:text-gray-900"
                >
                  {breadcrumb.name}
                </Link>
                {i !== BREADCRUMBS.length - 1 ? (
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                    className="ml-2 h-5 w-5 flex-shrink-0 text-gray-300"
                  >
                    <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
                  </svg>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        <div className="lg:p-14 p-4 md:flex gap-3 lg:gap-7 lg:mx-40 shadow-input rounded-xl mt-8 shadow-2xl bg-gradient-to-r from-indigo-900 to-indigo-600">
          <div className="w-[404px] sm:w-[552px] md:w-[440px] lg:w-[550px]">
            {/* Product images */}
            <div className="rounded-lg">
              <ImageSlider urls={validUrls} label={label} />
            </div>

            {/* Product Details */}
            <div className="border-x border-b border-muted">
              <div className="lg:px-4 px-2 pt-1">
                <div className="mt-4 flex justify-between items-start gap-4">
                  <h1 className="text-3xl font-bold tracking-tight sm:text-4xl text-gray-50 w-[80%] md:w-[85%]">
                    {product?.name}
                  </h1>
                  <div className="flex flex-col rounded-xl items-center bg-white/30 px-2 py-1 w-[20%] md:w-[15%]">
                    <Heart className='fill-red-600' />
                    <p className="font-bold">{`${likes} Likes`}</p>
                  </div>
                </div>

                <div className="flex mt-4 justify-between">
                  <div className="flex items-center">
                    <div className="rounded-full w-12 h-12">
                      <Image
                        className="h-auto w-12 rounded-full"
                        src={userIcon}
                        alt={""}
                      />
                    </div>
                    <Link className="text-white ml-2 text-xl" href={`/users/${userId}`}>
                      {userName}
                    </Link>
                  </div>
                  <div className="flex items-center">
                    <Check
                      aria-hidden="true"
                      className="h-7 w-7 flex-shrink-0 text-green-500"
                    />
                    <p className="ml-2 text-xl text-white">Verified</p>
                  </div>
                </div>

                <section className="mt-4">
                  <div className="mt-4 space-y-6">
                    <div className="text-base text-white">
                      {product.description}
                    </div>
                  </div>
                </section>
                <div className="mt-6">
                <div>{product.affiliated_with ? (<div>Affiliated With : <a href={product.affiliated_with} className="text-green-500 underline" target="_blank">{product.affiliated_with.substring(0, 30) + "..."}</a>
                </div>) : "" }</div>
                </div>
              </div>
              <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent my-8 h-[1px] w-full" />
              {/* add to cart part */}
              <div className="px-4 pb-8">
                <div className="flex justify-between items-center pb-4">
                  <div className="font-medium text-white text-2xl flex gap-1 items-center">
                    {product.price}
                    <img src={coinImage.src} alt="Coin" style={{ width: '25px', height: '26px' }} />
                  </div>

                  <div className="ml-4 rounded bg-pink-500 text-white px-3 text-lg">
                    {label}
                  </div>
                </div>
                <BuyNowProductWrapper product={product} />
              </div>
            </div>
          </div>

          <ScrollArea className="h-[528px] md:h-[828px] mt-6 md:mt-0">
            <div className="flex flex-col w-auto gap-4">
              {validUrls.map((url, i) => {
                return (
                  <div key={i} className="rounded-lg">
                    <Image
                      className="rounded-lg aspect-square"
                      src={url}
                      alt="Product image"
                      width={410}
                      height={410}
                    />
                  </div>
                );
              })}
            </div>
            <ScrollBar orientation="vertical" />
          </ScrollArea>
          
        </div>
        
      </div>

      <ProductReel
        href="/products"
        query={{ category: product.category, limit: 4 }}
        title={`Similar products`}
        subtitle={`Browse similar products just like '${product.name}'`}
      />

      {/* <div className="bg-background pt-4 mb-24">
        <div className="lg:p-14 p-4 md:flex gap-3 lg:gap-7 lg:mx-16 shadow-input rounded-xl mt-8 shadow-2xl bg-gradient-to-r from-indigo-900 to-indigo-600">
          <div className="w-auto">
            
            <div className="rounded-lg">
              <ImageSliderRent urls={validUrls} label={label} />
            </div>

            <div className="border-x border-b border-muted"> */}
              {/* Product Details */}
              {/* <div className="px-4 pt-1">
                <div className="mt-4">
                  <h1 className="top-2 right-4 text-3xl font-bold tracking-tight sm:text-4xl text-gray-50">
                    {product.name}
                  </h1>
                </div>

                <div className="flex my-5 space-x-8">
                  {productRatings.map((item, index) => {
                    return (
                      <div key={index} className="flex flex-col border-r border-white pr-8">
                        <div className="flex items-center gap-1">
                          <div className="">{item.number}</div>
                          <item.icon className="w-4 h-4 fill-white" />
                        </div>
                        <div>{item.name}</div>
                      </div>
                    );
                  })}
                
                </div>

                <div className="flex mt-4 justify-between">
                  <div className="flex items-center">
                    <div className="bg-gray-400 rounded-full w-12 h-12">
                    <Image
                        className="h-auto w-12 h-12 rounded-full"
                        src={userIcon}
                        alt={""}
                      />
                    </div>
                    <a className="text-white ml-3 text-xl" href="/users">
                      RentPrompt_User
                    </a>
                  </div>
                  <div className="flex items-center">
                    <Check
                      aria-hidden="true"
                      className="h-7 w-7 flex-shrink-0 text-green-500"
                    />
                    <p className="ml-2 text-xl text-white">Verified</p>
                  </div>
                </div>

                <section className="mt-4">
                  <div className="mt-4 space-y-6">
                    <p className="text-base text-white">
                      {product.description}
                    </p>
                  </div>
                </section>
              </div> */}

              {/* Divider */}
              {/* <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent my-8 h-[1px] w-full" /> */}

              {/* Product Examples */}
              {/* <div className="flex flex-col gap-4">
                <div className="">Examples</div>
                <ScrollArea className="w-[550px]">
                  <div className="flex gap-4">
                    {validUrls.map((url, i) => {
                      return (
                        
                          <Image
                          key={i}
                            className="rounded-lg w-auto"
                            src={url}
                            alt="Product image"
                            width={310}
                            height={310}
                          />
                        
                      );
                    })}
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              </div>
            </div>
          </div>

          <div className="border border-white w-full rounded-lg p-4 flex flex-col justify-between mt-6 md:mt-0 h-[700px]">
            <div className="flex flex-col gap-3">
              {type === "3D" ? (
                <>
                  <div>Enter 3D</div>
                  <div>
                    Enter subject as simple or complex as required to apply 3D
                    Flower Pattern Effect.
                  </div>
                </>
              ) : type === "gpt" ? (
                <>
                  <div>Enter gpt</div>
                  <div>Put the object you want</div>
                </>
              ) : type === "image" ? (
                <>
                  <div>Enter image</div>
                  <div>
                    Enter subject as simple or complex as required to apply Bold
                    Indigo Bloom Art effect.
                  </div>
                </>
              ) : type === "music" ? (
                <>
                  <div>Enter music</div>
                  <div>Enter entities for music.</div>
                </>
              ) : (
                <>
                  <div>Enter video</div>
                  <div>
                    Craft a LoFi anime wallpaper video clip GIF with a
                    placeholder for ambient weather.
                  </div>
                </>
              )}

              <input
                type="text"
                className="rounded-lg bg-muted-foreground p-2 border--none focus:outline-0 placeholder:text-white"
                placeholder="Bird On A Branch"
              />
            </div>
            <div className="bg-muted-foreground p-6 rounded-lg flex flex-col justify-center items-center">
              <button className="bg-gradient-to-r from-amber-500 to-pink-500 px-12 py-4 rounded-lg">
                <Play className="fill-black text-black" />
              </button>
            </div>
          </div> */}

          {/* <ScrollArea className="h-[828px]">
            <div className="flex flex-col w-auto gap-4">
              {validUrls.map((url, i) => {
                return (
                  <div key={i} className="rounded-lg">
                    <Image
                      className="rounded-lg aspect-square"
                      src={url}
                      alt="Product image"
                      width={410}
                      height={410}
                    />
                  </div>
                );
              })}
            </div>
            <ScrollBar orientation="vertical" />
          </ScrollArea> */}
        {/* </div>
      </div> */}
    </MaxWidthWrapper>
  );
};

export default Page;

