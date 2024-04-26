import CounterNum from "./counternum";
import { ServiceGlobe } from "./serviceglobe";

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
  return (
    <>
      {/* <div className="">
        <div className="max-w-screen-md mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between">
          <div className="mt-2 md:mt-4 mb-12 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-3xl">
              How we do it
            </h1>
          </div>
          <div className="mt-20">
            <ul className="">
              {listItems.map((item) => (
                <li key={item.number} className="text-left mb-10">
                  <div className="flex flex-row items-start">
                    <div className="flex flex-col items-center justify-center mr-5">
                      <div className="flex items-center justify-center h-20 w-20 rounded-full bg-card text-white border-4 -xl font-semibold">
                        {item.number}
                      </div>
                    </div>
                    <div className="px-5 pb-10">
                      <h4 className="text-lg leading-6 font-semibold text-white">
                        {item.headline}
                      </h4>
                      <p className="mt-2 text-base leading-6 text-white">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div> */}
      <div className="relative font-inter antialiased mt-[100px]">
        <main className="relative flex flex-col justify-center overflow-hidden">
          <div className="flex grid-col-1 md:grid-cols-2">
            <div className="w-full max-w-5xl  mx-auto px-4 md:px-6">
              <div className="mb-12 text-center">
                <h1 className="text-3xl font-bold tracking-tight sm:text-3xl">
                  Strong Community and Developers
                </h1>
              </div>
              <section className="grid gap-12 md:grid-cols-3 md:gap-16">
                {listItems.map((item) => (
                  <article key={item.number} className="text-center m-auto">
                    <h2>
                      {/* Render CounterNum component with appropriate props */}
                      <CounterNum
                        finalValue={item.number} // Example final value
                        duration={3000} // Example duration
                      />
                      <span className="inline-flex font-semibold text-white bg-clip-text text-transparent  mb-2">
                        {item.headline}
                      </span>
                    </h2>
                  </article>
                ))}
              </section>
              
            </div>
            <div>
              {/* <ServiceGlobe/> */}

            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default Counter;
