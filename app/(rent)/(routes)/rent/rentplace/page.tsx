import { RentCard } from "@/components/ui/rentcard";
import { rentCardData } from "@/constants";
import { Input } from "@/components/ui/input";

function RentPlace() {
  return (
    <div>
      <div className="flex min-h-screen">
        <aside className="sticky top-16 hidden md:flex flex-col px-16 w-60 overflow-y-auto ">
          <div>
            <h1 className="text-lg font-bold py-4">Filters</h1>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox1"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded"
              />
              <label
                htmlFor="checkbox1"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 1
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox2"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox2"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 2
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox3"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox3"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 3
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox4"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox4"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 4
              </label>
            </div>
          </div>
          <div>
            <h1 className="text-lg font-bold py-4">App Type</h1>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox1"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded"
              />
              <label
                htmlFor="checkbox1"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 1
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox2"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox2"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 2
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox3"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox3"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 3
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox4"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox4"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 4
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox5"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox5"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 5
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox6"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox6"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 6
              </label>
            </div>
            <div className="flex items-center mb-4">
              <Input
                id="checkbox7"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox7"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 7
              </label>
            </div>
            <div className="flex items-center">
              <Input
                id="checkbox8"
                type="checkbox"
                value=""
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label
                htmlFor="checkbox8"
                className="ms-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Checkbox 8
              </label>
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <h1 className="text-lg font-bold px-12 py-4">App Category</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-betweens border-t-2 border-indigo-600 py-6 px-6">
            {rentCardData.map((card, index) => (
              <RentCard
                key={index}
                mainImage={card.mainImage}
                additionalImages={card.additionalImages}
                username={card.username}
                prompt={card.prompt}
                category={card.category}
                rating={card.rating}
                description={card.description}
                label={card.label}
                price={card.price}
                className="inline-block mx-2"
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
export default RentPlace;
