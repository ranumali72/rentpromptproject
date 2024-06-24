import React, { useState } from "react";
import axios from "axios";

import { extractVariablesInBrackets } from "../../app/utils/extractVariables";
import Description from "../Description";
import Images from "../Images";
import Model from "../Model";
import ModelType from "../ModelType";
import Name from "../Name";
import Price from "../Price";

import "./global.css";

import classes from "./index.module.scss";
// import { Rapp } from "@/server/payload-types";
interface Model {
  id: string;
  name: string;
  type: string;
  settings: {
    positivePrompts: boolean;
    negativePrompts: boolean;
    sampler: boolean;
  };
  url: string;
  organisation: string;
  iframe?: string;
  contextLength: number;
  testKeys: { [key: string]: string }[];
  testCost: number;
  prodKeys: { [key: string]: string }[];
  prodCost: number;
  _status?: string;
  createdAt: string;
  updatedAt: string;
}
interface Rapp {
  id: string;
  name: string;
  description: string;
  price: number;
  image: Object;
  modelType: string;
  model: Model;
  textSettings: {
    positivePrompt: string;
    negativePrompt: string;
    promptInstructions: string;
  };
  imageSettings: Object;
  videoSettings: Object;
  musicSettings: Object;
  threeDSettings: Object;
  _status?: string;
  createdAt: string;
  updatedAt: string;
}

const serializeRapp = (children: Rapp, id: string): React.ReactNode[] => {
  const [output, setOutput] = useState();
  if (!children) {
    return [];
  }
  const result: React.ReactNode[] = [];

  result.push(
    <div id="static" className={classes.container}>
      <div className={classes.wrap}>
        <Images />
        <Name name={children.name} />
        <Description description={children.description} />
        <div className={classes.price}>
          <Price price={children.price} />
        </div>
      </div>
      <div className={classes.middleSection}>
        <ModelType modelType={children.modelType} />
        <Model model={children.model?.name} />
      </div>
    </div>
  );

  const positiveVariables = extractVariablesInBrackets(
    children.textSettings.positivePrompt
  ).map((variable) => {
    return (
      <div className={classes.field}>
        <label className={classes.formlabel}>{variable} : </label>
        <input type="text" name={variable} className={classes.textInput} />
      </div>
    );
  });
  const negativeVariables = extractVariablesInBrackets(
    children.textSettings.negativePrompt
  ).map((variable) => {
    return (
      <div className={classes.field}>
        <label className={classes.formlabel}>{variable} : </label>
        <input type="text" name={variable} className={classes.textInput} />
      </div>
    );
  });
  const instructVariables = extractVariablesInBrackets(
    children.textSettings.promptInstructions
  ).map((variable) => {
    return (
      <div className={classes.field}>
        <label className={classes.formlabel}>{variable} : </label>
        <input type="text" name={variable} className={classes.textInput} />
      </div>
    );
  });

  result.push(
    <div id="input" className={classes.formcontainer}>
      <form
        className={classes.formgroup}
        onSubmit={async (e) => {
          e.preventDefault();
          const formData = new FormData(e.target);
          const formObject = Object.fromEntries(formData.entries());
          try {
            console.log("backend call");
            console.log(formObject);
            const res = await axios.post(
              `http://localhost:3000/api/somepath/${id}`,
              formObject
            );
            console.log("backend response");
            console.log(res.data);
            setOutput(res.data);
          } catch (e: any) {
            console.log(e);
          }
        }}
      >
        {positiveVariables}
        {negativeVariables}
        {instructVariables}
        <button type="submit" className={classes.button}>
          Submit
        </button>
      </form>
    </div>
  );
  result.push(
    <div id="output" className={classes.output}>
      Output Section{output}
    </div>
  );
  return result;
};
export default serializeRapp;
