
const Herobg = (props) => (
  <svg
    viewBox="0 0 800 800"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <g clipPath="url(#a)">
      <path fill="#000000" d="M0 0h800v800H0z" />
      <path
        d="M800 0c0 220.914-179.086 400-400 400S0 220.914 0 0z"
        fill="url(#b)"
      />
      <path fill="url(#c)" d="M0 400h800v400H0z" />
    </g>
    <defs>
      <linearGradient
        id="b"
        x1={400}
        y1={400}
        x2={400}
        y2={0}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#F97AE5" />
        <stop offset={0.5} stopColor="#0167D5" />
        <stop offset={1} stopColor="#000000" />
      </linearGradient>
      <linearGradient
        id="c"
        x1={400}
        y1={800}
        x2={400}
        y2={400}
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#000000" />
        <stop offset={0.5} stopColor="#0167D5" />
        <stop offset={1} stopColor="#F97AE5" />
      </linearGradient>
      <clipPath id="a">
        <path fill="#fff" d="M0 0h800v800H0z" />
      </clipPath>
    </defs>
  </svg>
);

export default Herobg;
