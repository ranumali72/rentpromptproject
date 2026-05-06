"use client"

import { MotionValue, motion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';
import Container from '../ui/container';

interface NumberProps {
  mv: MotionValue<number>;
  number: number;
  height: number;
}

function Number({ mv, number, height }: NumberProps) {
  let y = useTransform(mv, latest => {
    let placeValue = latest % 10;
    let offset = (10 + number - placeValue) % 10;
    let memo = offset * height;
    if (offset > 5) {
      memo -= 10 * height;
    }
    return memo;
  });

  const style: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  return <motion.span style={{ ...style, y }}>{number}</motion.span>;
}

interface DigitProps {
  place: number;
  value: number;
  height: number;
  digitStyle?: React.CSSProperties;
}

function Digit({ place, value, height, digitStyle }: DigitProps) {
  let valueRoundedToPlace = Math.floor(value / place);
  let animatedValue = useSpring(valueRoundedToPlace);

  useEffect(() => {
    animatedValue.set(valueRoundedToPlace);
  }, [animatedValue, valueRoundedToPlace]);

  const defaultStyle: React.CSSProperties = {
    height,
    position: 'relative',
    width: '1ch',
    fontVariantNumeric: 'tabular-nums'
  };

  return (
    <div style={{ ...defaultStyle, ...digitStyle }}>
      {Array.from({ length: 10 }, (_, i) => (
        <Number key={i} mv={animatedValue} number={i} height={height} />
      ))}
    </div>
  );
}

interface CounterProps {
  value?: number;
  autoIncrement?: boolean;
  incrementInterval?: number;
  fontSize?: number;
  padding?: number;
  places?: number[];
  gap?: number;
  borderRadius?: number;
  horizontalPadding?: number;
  textColor?: string;
  fontWeight?: React.CSSProperties['fontWeight'];
  containerStyle?: React.CSSProperties;
  counterStyle?: React.CSSProperties;
  digitStyle?: React.CSSProperties;
  gradientHeight?: number;
  gradientFrom?: string;
  gradientTo?: string;
  topGradientStyle?: React.CSSProperties;
  bottomGradientStyle?: React.CSSProperties;
}

export default function Counter({
  value: initialValue = 0,
  autoIncrement = true,
  incrementInterval = 1000,
  fontSize = 100,
  padding = 0,
  places = [100, 10, 1],
  gap = 8,
  borderRadius = 4,
  horizontalPadding = 8,
  textColor = 'white',
  fontWeight = 'bold',
  containerStyle,
  counterStyle,
  digitStyle,
  gradientHeight = 16,
  gradientFrom = 'black',
  gradientTo = 'transparent',
  topGradientStyle,
  bottomGradientStyle
}: CounterProps) {
  const [value, setValue] = useState(initialValue);
  const [screenWidth, setScreenWidth] = useState(0);

  // Auto-increment effect
  useEffect(() => {
    if (autoIncrement) {
      const interval = setInterval(() => {
        setValue(prev => prev + 1);
      }, incrementInterval);

      return () => clearInterval(interval);
    }
  }, [autoIncrement, incrementInterval]);

  // Responsive screen width tracking — debounced so setState fires once
  // after the user stops resizing, not on every pixel of drag
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const updateWidth = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setScreenWidth(window.innerWidth);
      }, 150);
    };

    updateWidth(); // set initial value immediately (no debounce on mount)
    window.addEventListener('resize', updateWidth, { passive: true });
    return () => {
      window.removeEventListener('resize', updateWidth);
      clearTimeout(timeoutId);
    };
  }, []);

  // Responsive calculations
  const getResponsiveFontSize = () => {
    if (screenWidth < 640) return fontSize * 0.4; // mobile
    if (screenWidth < 1024) return fontSize * 0.7; // tablet
    return fontSize; // desktop
  };

  const getResponsiveGap = () => {
    if (screenWidth < 640) return gap * 0.5;
    if (screenWidth < 1024) return gap * 0.75;
    return gap;
  };

  const responsiveFontSize = getResponsiveFontSize();
  const responsiveGap = getResponsiveGap();
  const height = responsiveFontSize + padding;

  const defaultContainerStyle: React.CSSProperties = {
    position: 'relative',
    display: 'inline-block'
  };

  const defaultCounterStyle: React.CSSProperties = {
    fontSize: responsiveFontSize,
    display: 'flex',
    gap: responsiveGap,
    overflow: 'hidden',
    borderRadius: borderRadius,
    paddingLeft: horizontalPadding,
    paddingRight: horizontalPadding,
    lineHeight: 1,
    justifyContent: "center",
    alignItems: "center",  
    color: textColor,
    fontWeight: fontWeight
  };

  const gradientContainerStyle: React.CSSProperties = {
    pointerEvents: 'none',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0
  };

  const dollarSignStyle: React.CSSProperties = {
    height,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '1ch',
    fontVariantNumeric: 'tabular-nums'
  };

  const defaultTopGradientStyle: React.CSSProperties = {
    height: gradientHeight,
    background: `linear-gradient(to bottom, ${gradientFrom}, ${gradientTo})`
  };

  const defaultBottomGradientStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: gradientHeight,
    background: `linear-gradient(to top, ${gradientFrom}, ${gradientTo})`
  };

  return (
    <Container>
    <div style={{ ...defaultContainerStyle, ...containerStyle }} className='w-full'>
      <div style={{ ...defaultCounterStyle, ...counterStyle }}>
        <div style={dollarSignStyle}>$</div>
        {places.map(place => (
          <Digit key={place} place={place} value={value} height={height} digitStyle={digitStyle} />
        ))}
      </div>
      <div style={gradientContainerStyle}>
        <div style={topGradientStyle ? topGradientStyle : defaultTopGradientStyle} />
        <div style={bottomGradientStyle ? bottomGradientStyle : defaultBottomGradientStyle} />
      </div>
      
    </div>
    <h2 className='text-center py-4'>What RentPrompts AI entrepreneurs took home last month.</h2>
    </Container>
  );
}
