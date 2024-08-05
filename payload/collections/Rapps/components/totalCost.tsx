import React, { useEffect } from "react";
import { useField, useFormFields } from "payload/components/forms";

const totalCost = ({ path }) => {
  const { value: ComputationCost } = useFormFields<any>(
    ([fields, dispatch]) => fields.computationcost
  );
  const { value: estimatedPrice } = useFormFields<any>(
    ([fields, dispatch]) => fields.price
  );

  const { value, setValue } = useField<number>({ path });
  useEffect(() => {
    console.log("totalCost", ComputationCost, "estimatedPrice", estimatedPrice);
    setValue(ComputationCost + estimatedPrice);
  }, [ComputationCost, estimatedPrice]);

  return <div>Total Cost:{value}</div>;
};

export default totalCost;
