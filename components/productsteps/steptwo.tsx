export const Step2 = ({ nextStep, prevStep, formData, setFormData }) => {
    const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
    };
  
    const handleNextStep = () => {
      if (!formData.name || !formData.description) {
        alert("Please fill all required fields.");
      } else {
        nextStep();
      }
    };
  
    return (
      <div className="p-8 rounded-lg max-w-4xl mx-auto text-gray-100">
        <h3 className="md:text-4xl text-2xl font-extrabold text-center mb-8">
          Step 2 : Enter Product Details
        </h3>
  
        <div className="grid gap-0">
          <label htmlFor="" className="">Product Title : </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Product Name"
            className="w-full p-3 border text-white border-gray-300 rounded-xl bg-indigo-900  focus:outline-none focus:ring-2 focus:ring-purple-400"
          />

          <label htmlFor="" className="mt-4">Product Description : </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Product Description"
           className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
          ></textarea>

          <label htmlFor="" className="mt-4">Product Price : </label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            placeholder="Price (in USD)"
           className="w-full p-3 border border-gray-300 rounded-xl bg-indigo-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>
  
        <div className="flex justify-between mt-8">
          <button
            onClick={prevStep}
            className="bg-gray-500 text-white py-3 px-10 rounded-lg font-semibold shadow-md hover:bg-gray-600 transition-all duration-300"
          >
            Back
          </button>
          <button
            onClick={handleNextStep}
            className="bg-blue-600 text-white py-3 px-10 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-all duration-300"
          >
            Next
          </button>
        </div>
      </div>
    );
  };