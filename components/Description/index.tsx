import React from 'react'
import DescriptionToggle from '../DescriptionToggle';

interface props {
  description: string
}
const Description = ({ description }) => {
  return (
    <div>
      {/* <DescriptionToggle description={description} /> */}
      {description}
    </div>
  );
};


export default Description