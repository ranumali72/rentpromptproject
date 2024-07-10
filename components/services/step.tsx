const HowWeDid = () => {
  const sectionsData = [
    {
      number: "1",
      title: "Register",
      description: "Choose AI assistants to create your image variations.",
    },
    {
      number: "2",
      title: "Create your image",
      description: "Choose AI assistants to create your image variations.",
    },
    {
      number: "3",
      title: "Download",
      description: "Choose AI assistants to create your image variations.",
    },
    {
      number: "4",
      title: "Ai",
      description: "Choose AI assistants to create your image variations.",
    },
    // Add more sections as needed
  ];
  return (
    <>
      <div className="container">
        <section className="relative overflow-hidden mt-[100px]" >
          <div className="mt-2 mb-12 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-3xl">
              How we do it
            </h1>
          </div>
          <div className="mt-2 md:mt-0 pb-6 lg:pb-24 overflow-hidden">
            <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8 relative">
              <div className="relative mt-12 lg:mt-20">
                <div className="absolute inset-x-0 hidden xl:px-44 top-2 md:block md:px-20 lg:px-28">
                  <svg
                    className="w-full"
                    xmlns="http://www.w3.org/2000/svg"
                    width="900"
                    height="48"
                    viewBox="0 0 875 48"
                    fill="none"
                  >
                    <path
                      d="M2 29C20.2154 33.6961 38.9915 35.1324 57.6111 37.5555C80.2065 40.496 102.791 43.3231 125.556 44.5555C163.184 46.5927 201.26 45 238.944 45C312.75 45 385.368 30.7371 458.278 20.6666C495.231 15.5627 532.399 11.6429 569.278 6.11109C589.515 3.07551 609.767 2.09927 630.222 1.99998C655.606 1.87676 681.208 1.11809 706.556 2.44442C739.552 4.17096 772.539 6.75565 805.222 11.5C828 14.8064 850.34 20.2233 873 24"
                      stroke="#D4D4D8"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="1 12"
                    />
                  </svg>
                </div>
                <div className="relative grid grid-cols-2 text-center gap-y-8 sm:gap-y-10 md:gap-y-12 md:grid-cols-4 gap-x-6">
                  {sectionsData.map((section, index) => (
                    <div
                      key={index}
                      className={`flex flex-col items-center ${
                        index % 2 === 1 ? "md:relative md:top-[-90px]" : ""
                      }`}
                    >
                      <div
                        className={`flex items-center justify-center w-16 h-16 mx-auto bg-card ${
                          index % 2 === 0 ? "border-2" : ""
                        } rounded-full shadow`}
                      >
                        <span className="text-xl font-semibold text-white">
                          {section.number}
                        </span>
                      </div>
                      <div
                        className={`order-last  ${
                          index % 2 === 1 ? "md:order-first" : ""
                        }`}
                      >
                        <h3 className="mt-4 sm:mt-4 text-xl font-semibold leading-tight text-gray-900 text-white md:mt-3">
                          {section.title}
                        </h3>
                        <p className="mt-3 sm:mt-3 text-base text-white">
                          {section.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
export default HowWeDid;
