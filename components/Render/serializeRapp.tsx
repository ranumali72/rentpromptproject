
//~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

import React, { useState } from "react";
import axios from "axios";
import { extractVariablesInBrackets } from "../../app/utils/extractVariables";
import Description from "../Description";
import Images from "../Images";
import Model from "../Model";
import ModelType from "../ModelType";
import Name from "../Name";
import Price from "../Price";
import { Label } from "../ui/label";
import { Input } from "../ui/input";

interface Rapp {
  id: string;
  name: string;
  description: string;
  price: number;
  image: Object;
  modelType: string;
  model: { name: string } | null;
  textSettings: {
    positivePrompt: string;
    negativePrompt: string;
    promptInstructions: string;
  };
}

const SerializeRapp = (children: Rapp, id: string): React.ReactNode => {
  const [output, setOutput] = useState<string | undefined>();

  if (!children) {
    return null;
  }

  const positiveVariables = extractVariablesInBrackets(
    children.textSettings.positivePrompt
  ).map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-md font-medium ml-1">{variable}:</Label>
      <Input
        type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600 rounded-lg"
      />
    </div>
  ));

  const negativeVariables = extractVariablesInBrackets(
    children.textSettings.negativePrompt
  ).map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-md font-medium ml-1">{variable}:</Label>
      <Input
        type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600 rounded-lg"
      />
    </div>
  ));

  const instructVariables = extractVariablesInBrackets(
    children.textSettings.promptInstructions
  ).map((variable, i) => (
    <div key={i} className="mb-4">
      <Label className="block text-md font-medium ml-1">{variable}:</Label>
      <Input
        type="text"
        name={variable}
        className="w-full p-2 bg-indigo-600 rounded-lg"
      />
    </div>
  ));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-white p-6">
      <div className="bg-indigo-800 h-fit border-2 border-indigo-600 text-white px-6 py-4 rounded-lg shadow-lg">
        <div className="flex flex-col mb-4">
          <Images />
          <Name name={children.name} />
          <Description description={children.description} />
          <div className="price">
            <Price price={children.price} />
          </div>
        </div>
        <div className="flex items-center mb-4">
          <ModelType modelType={children.modelType} />
          <Model model={children.model?.name || 'Unknown ID'} />
        </div>
      </div>
      <div>
      <div className="bg-indigo-800 h-fit min-h-96 border-2 border-indigo-600 text-white px-6 py-4 rounded-lg shadow-lg">
        <form
          className="flex flex-col"
          onSubmit={async (e : any) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const formObject = Object.fromEntries(formData.entries());
            try {
              const res = await axios.post(`http://localhost:3000/api/somepath/${id}`, formObject);
              setOutput(res.data);
            } catch (e: any) {
              console.log(e);
            }
          }}
        >
          <p className="mb-2 text-lg">Choose a theme related to vision</p>
          {positiveVariables}
          {negativeVariables}
          {instructVariables}
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg mt-4"
          >
            Submit
          </button>
        </form>
      </div>
      {output && (
        <div className="bg-indigo-800 mt-4 h-fit border-2 border-indigo-600 text-white px-6 py-4 rounded-lg shadow-lg">
          <h2 className="text-lg mb-2">Output Section:</h2> <div className="bg-indigo-500 px-4 py-3 rounded-lg">{output}</div>
        </div>
      )}
      </div>
    </div>
  );
};

export default SerializeRapp;

