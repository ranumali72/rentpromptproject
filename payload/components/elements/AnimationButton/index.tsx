import React from 'react';
import './index.scss'

const AnimationButton = () => {
  return (
    <div className="wrapper">
      <a href="/" className="c-btn">
        <span className="c-btn__label">
          Rentprompts.com
          <svg
  width="15"
  height="15"
  viewBox="0 0 24 24"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
>
  <path
    d="M12 3L3 12h3v7h6v-5h2v5h6v-7h3L12 3z"
    fill="currentColor"
  />
</svg>
        </span>
      </a>
    </div>
  );
};

export default AnimationButton;
