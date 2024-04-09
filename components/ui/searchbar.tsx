interface MenuItemProps {
    mainheader: boolean;
  }
const SearchBar = ({mainheader}:MenuItemProps) =>{
    return(
        <>
        <div className={`flex ${mainheader ? "mt-0 hidden lg:flex md:w-full lg:w-80" : "w-full justify-between mt-6"}`}>
                  <div className="relative w-full">
                    <input
                      type="search"
                      id="default-search"
                      className="block w-full py-2 px-7 text-sm text-gray-900 border border-gray-300 rounded-tl-lg rounded-bl-lg rounded-tr-none rounded-br-none bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white focus:outline-none"
                      placeholder="Search..."
                    />

          <div className="absolute inset-y-0 start-0 flex items-center pointer-events-none">
            <svg
              className="w-6 h-4 ps-3 text-gray-500 dark:text-gray-400 "
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 20 20"
            >
              <path
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
              ></path>
            </svg>
          </div>
        </div>
      </div>
    </>
  );
};

export default SearchBar;
