import React from "react";

const customName = ({ name, type, label, admin, required }) => {
  return (
    <>
      <label>{label}</label>
      <br />
      <input
        type={type}
        name={name}
        required={true}
        placeholder={admin.placeholder}
      />
      <br />
      <em>{admin.description}</em>
    </>
  );
};

export default customName;
