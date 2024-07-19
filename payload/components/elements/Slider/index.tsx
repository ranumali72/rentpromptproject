import React from 'react';
//import './index.module.scss'

const Slider = () => {
  return (
    <div className="kawaii-robot">
      <div className="robot-antenna"></div>
      <div className="robot-head">
        <div className="eyes">
          <div className="eyes-left"></div>
          <div className="eyes-right"></div>
          <div className="mouth"></div>
        </div>
      </div>
      <div className="robot-body">
        <div className="robot-hand-left"></div>
        <div className="robot-hand-right"></div>
        <div className="robot-belt"></div>
        <div className="robot-leg-left"></div>
        <div className="robot-leg-right"></div>
      </div>
      <div className="robot-shadow"></div>
    </div>
  );
};

export default Slider;
