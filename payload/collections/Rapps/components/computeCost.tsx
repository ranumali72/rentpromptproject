import axios from "axios";
import { useFormFields } from "payload/components/forms";
import React, { useEffect, useState } from "react";
import { useField } from "payload/components/forms";

type Props = { path: string };

const ComputationCost: React.FC<Props> = ({ path }) => {
  const { value, setValue } = useField<string>({ path });
  const model = useFormFields<any>(([fields, dispatch]) => fields.model);

  useEffect(() => {
    if(model.value)
       func().then((data) => setValue(data.cost));
  }, [value, model]);

  const func = async () => {
    const { data } = await axios.get(`/api/models/${model.value}`);
    console.log("modelData", data);
    return data;
  };

  return (
    <div className="padding">
      {/* <h1>{value}</h1> */}
     <span className="">
       Computation Cost
     </span>
     <input
        type="number"
        className="input-custom-field py-12"
        value={value}
        required
      />
    </div>
  );
};
export default ComputationCost;
