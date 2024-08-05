import Image from "next/image";
import { Icons } from "../Icons";
import MaxWidthWrapper from "../MaxWidthWrapper";
// import logo from "../../public/img/aitoolimg/nft-stonks-up.png"

const WhoWeAre = () => {
  return (
    <>
      <MaxWidthWrapper className="px-0 md:px-10 rounded md:rounded-lg">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 mt-24  border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-4 md:px-6 dark:focus:ring-offset-gray-800 transition-all relative h-auto md:h-[350px]">
          <div className="absolute -z-10 opacity-50 inset-0">
            <Image
              height={400}
              width={1100}
              src="https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/Image5.png"
              alt=""
              className="object-cover w-full h-full"
            />
          </div>
          <div className="mx-auto max-w-2xl lg:pt-[50px]  sm:px-6 py-5 md:py-0 md:grid md:max-w-7xl md:grid-cols-2 md:gap-x-8 md:px-8 place-items-center">
            {/* Product images */}
            <div className="md:self-center z-10 h-full flex justify-center items-center">
              <div className="aspect-square rounded-lg flex items-center justify-center">
                <Icons.logo className="h-[200px] fill-white w-60 stroke-4 dark:stroke-white stroke-white" />
              </div>
            </div>

            {/* Product Details */}
            <div className="md:max-w-lg md:self-end h-full">
              <div>
                <div className="mt-2 md:mt-4">
                  <h1 className="text-3xl font-bold tracking-tight sm:text-3xl">
                    Who We Are ?
                  </h1>
                </div>

                <section className="mt-2 md:mt-4">
                  At Rentprompts, we are a community-driven platform powered by
                  a team of innovative generative AI engineers who are dedicated
                  to simplifying the production and monetization of generative
                  AI applications. By offering a user-friendly marketplace and
                  central hub of prompts, we empower users to explore the
                  transformative potential of generative AI effortlessly.
                </section>
              </div>
            </div>
          </div>
        </div>
      </MaxWidthWrapper>
    </>
  );
};
export default WhoWeAre;
