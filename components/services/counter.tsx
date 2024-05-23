import { Star, Heart, CheckCircle, RatIcon } from 'lucide-react';
import CounterNum from "./counternum";
import Image from "next/image";
import MaxWidthWrapper from "../MaxWidthWrapper";

const Counter = () => {
  const listItems = [
    {
      number: 40,
      headline: "Enter Headline 1",
      description:
        "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Maiores impedit perferendis suscipit eaque, iste dolor cupiditate blanditiis ratione.",
    },
    {
      number: 30,
      headline: "Enter Headline 2",
      description:
        "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Maiores impedit perferendis suscipit eaque, iste dolor cupiditate blanditiis ratione.",
    },
    {
      number: 25,
      headline: "Enter Headline 3",
      description:
        "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Maiores impedit perferendis suscipit eaque, iste dolor cupiditate blanditiis ratione.",
    },
  ];
  const iconMap = {
    'Enter Headline 1': Star,
    'Enter Headline 2': Heart,
    'Enter Headline 3': CheckCircle,
  };
  
  return (
    <>
     
      <MaxWidthWrapper>
        <div className="relative font-inter antialiased mt-[100px]">
          <main className="relative flex flex-col justify-center overflow-hidden">
            <div className="mb-12 text-center">
              <h1 className="text-3xl font-bold tracking-tight sm:text-3xl">
                Strong Community and Developers
              </h1>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* First Box */}

              <div className="w-full max-w-5xl mx-auto px-4 md:px-6">
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit.
                  Delectus accusantium quas officiis pariatur deserunt veritatis
                  tempora odio magni rerum laudantium voluptate saepe voluptatum
                  doloribus neque corrupti adipisci explicabo sed iusto nobis,
                  tempore iure natus quam! Dolorum ipsum non tempore
                  necessitatibus?
                </p>
                <section className="grid gap-12 md:grid-cols-3 md:gap-16">
                  {listItems.map((item) => (
                    <article key={item.number} className="text-center m-auto">
                      <h2>
                        <RatIcon/>
                        <CounterNum
                          finalValue={item.number} // Example final value
                          duration={3000} // Example duration
                        />
                        <span className="inline-flex font-semibold text-white bg-clip-text text-transparent mb-2">
                          {item.headline}
                        </span>
                      </h2>
                    </article>
                  ))}
                </section>
              </div>

              {/* Second Box */}
              <div className="w-full max-w-5xl mx-auto d-none md:d-block px-4 md:px-6">
                {/* Content for the second box goes here */}
                <Image
                  src="/img/aitoolimg/stong.jpg"
                  alt=""
                  width={570}
                  height={220}
                />
              </div>
            </div>
          </main>
        </div>
      </MaxWidthWrapper>



      <MaxWidthWrapper>
        <div className="relative font-inter antialiased mt-[100px]">
          <main className="relative flex flex-col justify-center overflow-hidden">
            <div className="mb-12 text-center">
              <h1 className="text-3xl font-bold tracking-tight sm:text-3xl">
                Strong Community and Developers
              </h1>
            </div>
            
            <div className="grid grid-cols-1 gap-4 md:gap-6">
              {/* First Box */}

              <div className="w-full max-w-5xl mx-auto px-4 md:px-6">
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit.
                  Delectus accusantium quas officiis pariatur deserunt veritatis
                  tempora odio magni rerum laudantium voluptate saepe voluptatum
                  doloribus neque corrupti adipisci explicabo sed iusto nobis,
                  tempore iure natus quam! Dolorum ipsum non tempore
                  necessitatibus?
                </p>
                <section className="grid gap-12 md:grid-cols-3 md:gap-16">
                  {listItems.map((item) => (
                    <article key={item.number} className="text-center m-auto">
                      <h2>
                        <RatIcon />
                        <CounterNum
                          finalValue={item.number} // Example final value
                          duration={3000} // Example duration
                        />
                        <span className="inline-flex font-semibold text-white bg-clip-text text-transparent mb-2">
                          {item.headline}
                        </span>
                      </h2>
                    </article>
                  ))}
                </section>
              </div>

              {/* Second Box */}
              {/* <div className="w-full max-w-5xl mx-auto d-none md:d-block px-4 md:px-6">
                <Image
                  src="/img/aitoolimg/stong.jpg"
                  alt=""
                  width={570}
                  height={220}
                />
              </div> */}
            </div>
          </main>
        </div>
      </MaxWidthWrapper>
    </>
  );
};

export default Counter;
