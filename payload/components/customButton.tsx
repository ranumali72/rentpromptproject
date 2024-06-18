import { CustomSaveButtonProps } from "payload/types";
import React from "react";

export const CustomSaveButton: CustomSaveButtonProps = ({
  DefaultButton,
  label,
  save,
}) => {
  return <DefaultButton label={label} save={save} />;
};
