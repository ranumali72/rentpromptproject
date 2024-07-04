import React from "react";
import { extractVariablesInBrackets } from "../../app/utils/extractVariables";
import Name from "../Name";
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

const serializeModel = (children: Model): React.ReactNode[] => {
  if (!children) {
    return [];
  }
  const result: React.ReactNode[] = [];

  result.push(<Name name={children.name} />);
  result.push(<div key={children.id}>{children.type}</div>);
  result.push(<div key={children.id}>{children.contextLength}</div>);
  // result.push(<div key={children.id}>{children.url}</div>)
  result.push(<div key={children.id}>{children.organisation}</div>);
  // result.push(<div key={children.id}>{children.iframe}</div>)
  result.push(
    <div key={children.id}>
      {children.settings.positivePrompts ? "+ve" : "something"}
    </div>
  );
  result.push(
    <div key={children.id}>
      {children.settings.negativePrompts ? "-ve" : "something"}
    </div>
  );
  result.push(
    <div key={children.id}>
      {children.settings.sampler ? "sampler" : "something"}
    </div>
  );

  return result;
};
export default serializeModel;
