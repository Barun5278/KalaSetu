import React, { useState, useRef } from 'react';
import { View, StyleSheet, Platform, ViewStyle, StyleProp } from 'react-native';

interface TiltCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  maxTilt?: number;
  glare?: boolean;
  scale?: number;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  style,
  maxTilt = 10,
  glare = true,
  scale = 1.025,
}) => {
  const cardRef = useRef<View>(null);
  const [transformStyle, setTransformStyle] = useState<string>(
    'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
  );
  const [glarePosition, setGlarePosition] = useState<{ x: number; y: number; opacity: number }>({
    x: 50,
    y: 50,
    opacity: 0,
  });

  if (Platform.OS !== 'web') {
    return <View style={style}>{children}</View>;
  }

  const handleMouseMove = (e: any) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -maxTilt;
    const rotY = ((x - centerX) / centerX) * maxTilt;

    setTransformStyle(
      `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`
    );

    if (glare) {
      setGlarePosition({
        x: Math.round((x / rect.width) * 100),
        y: Math.round((y / rect.height) * 100),
        opacity: 0.3,
      });
    }
  };

  const handleMouseLeave = () => {
    setTransformStyle('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    if (glare) {
      setGlarePosition((prev) => ({ ...prev, opacity: 0 }));
    }
  };

  return (
    <View
      ref={cardRef}
      style={[
        styles.container,
        style,
        {
          transform: transformStyle,
          transitionProperty: 'transform',
          transitionDuration: '0.16s',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          willChange: 'transform',
        } as any,
      ]}
      {...({
        onMouseMove: handleMouseMove,
        onMouseLeave: handleMouseLeave,
      } as any)}
    >
      {children}
      {glare && (
        <View
          pointerEvents="none"
          style={[
            styles.glareLayer,
            {
              opacity: glarePosition.opacity,
              backgroundImage: `radial-gradient(circle at ${glarePosition.x}% ${glarePosition.y}%, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0) 65%)`,
            } as any,
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    ...(Platform.OS === 'web' ? ({ transformStyle: 'preserve-3d' } as any) : {}),
  },
  glareLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    ...(Platform.OS === 'web'
      ? ({
          borderRadius: 'inherit',
          transitionProperty: 'opacity',
          transitionDuration: '0.25s',
          transitionTimingFunction: 'ease',
        } as any)
      : {}),
    zIndex: 10,
  },
});
