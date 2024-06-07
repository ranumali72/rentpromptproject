import Image from "next/image";

function rentSpace() {
    return (
        <div className="flex text-white p-6">
          <div className="w-full md:w-1/2 mx-auto">
            <div className="flex flex-col mb-4">
              <Image
                width="500"
                height="500"
                src="/img/prompt6.png"
                alt="App Icon"
                className="w-96 h-60 object-cover rounded mr-3 mb-4"
              />
              <div>
                <h1 className="text-3xl font-bold">Artists Fashion Collage</h1>
                <span className="text-zinc-400">Tested</span>
              </div>
            </div>
            <div className="flex items-center mb-4">
              <Image
                width="500"
                height="500"
                src="/img/prompt6.png"
                alt="User Avatar"
                className="w-10 h-10 rounded-full mr-2"
              />
              <span>@ango0410</span>
              <span className="ml-4 flex items-center">
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-zinc-400 mr-1"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>{' '}
            15
          </span>
          <span className="ml-4 flex items-center">
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-yellow-400 mr-1"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01" />
            </svg>{' '}
            5.0
          </span>
              <span className="ml-4 text-zinc-400">1 rating</span>
            </div>
            <p className="text-zinc-400 mb-4">
              Unique fashion portrait of ARTIST with original collage style, pastel
              hues, and bold outlines.{' '}
              <a href="#" className="text-blue-400">
                ...more
              </a>
            </p>
            <p className="text-zinc-400 mb-4">1 hour ago</p>
            <p className="mb-4">Click an example to load it into the app</p>
            <div className="flex overflow-x-scroll space-x-4 mb-4">
              <Image
                width="500"
                height="500"
                src="/img/prompt6.png"
                alt="Example 1"
                className="w-36 h-36 rounded-lg"
              />
              <Image
                width="500"
                height="500"
                src="/img/prompt6.png"
                alt="Example 2"
                className="w-36 h-36 rounded-lg"
              />
              <Image
                width="500"
                height="500"
                src="/img/prompt6.png"
                alt="Example 3"
                className="w-36 h-36 rounded-lg"
              />
              <Image
                width="500"
                height="500"
                src="/img/prompt6.png"
                alt="Example 4"
                className="w-36 h-36 rounded-lg"
              />
              <Image
                width="500"
                height="500"
                src="/img/prompt6.png"
                alt="Example 4"
                className="w-36 h-36 rounded-lg"
              />
              <Image
                width="500"
                height="500"
                src="/img/prompt6.png"
                alt="Example 4"
                className="w-36 h-36 rounded-lg"
              />
              {/* Add more images as needed */}
            </div>
            <div className="bg-indigo-600 p-4 rounded-lg">
              <h2 className="text-xl mb-2">Related prompt</h2>
              <div className="flex items-center">
                <Image
                  width="500"
                  height="500"
                  src="/img/prompt6.png"
                  alt="Related Prompt Image"
                  className="w-32 h-20 object-cover rounded mr-3"
                />
                <div>
                  <h3 className="text-lg">Artists Fashion Collages</h3>
                  <p className="text-zinc-400">Midjourney</p>
                  <p className="text-zinc-400">$3.99</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    };
export default rentSpace