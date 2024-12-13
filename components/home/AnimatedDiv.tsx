import React from 'react';

interface ContainerProps {
    children?: React.ReactNode;
    className?: string;
    backgroundColor?: string;
  }
  
  const AnimatedDiv: React.FC<ContainerProps> = ({
    children,
  }) => {
    return (
        <div className="relative text-6xl">
        <div className="absolute -left-32 -top-10 flex -rotate-45">
          <div className="motion-rotate-loop-[360deg]/reset motion-duration-2000 motion-ease-linear">⚙️</div>
          <div className="-ml-2 text-5xl -motion-rotate-loop-[360deg]/reset motion-duration-2000 motion-ease-linear">⚙️</div>
        </div>
  
        <div className="absolute -top-16 left-1/2 translate-x-8 rotate-12 motion-preset-float motion-translate-y-loop-25">🛸</div>
  
        <div className="absolute -right-12 top-1/2 -translate-y-1/2 motion-rotate-loop-45 motion-duration-1000 motion-delay-500 motion-ease-bounce">🔨</div>
  
        <div className="absolute text-5xl -z-10 -bottom-16 -left-4 -rotate-12 motion-opacity-loop-50 motion-duration-[1s]">💡</div>
  
        <div className="absolute text-5xl -bottom-16 right-2 motion-preset-pulse-sm motion-duration-200">💣</div>
  
        <div className="select-none text-9xl font-black text-black/90 motion-duration-[0.2s] hover:motion-text-loop-[#f8ff8c]">{children}</div>
      </div>
    );
  };
  
export default AnimatedDiv;