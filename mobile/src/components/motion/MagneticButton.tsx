import React, { useState } from 'react';
import { TouchableOpacity, Platform, ViewStyle, StyleProp } from 'react-native';

interface MagneticButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  pullStrength?: number;
  activeOpacity?: number;
  disabled?: boolean;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onPress,
  style,
  pullStrength = 0.35,
  activeOpacity = 0.85,
  disabled = false,
}) => {
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  if (Platform.OS !== 'web') {
    return (
      <TouchableOpacity
        style={style}
        onPress={onPress}
        activeOpacity={activeOpacity}
        disabled={disabled}
      >
        {children}
      </TouchableOpacity>
    );
  }

  const handleMouseMove = (e: any) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);

    setOffset({
      x: x * pullStrength,
      y: y * pullStrength,
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const isResting = offset.x === 0 && offset.y === 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={activeOpacity}
      disabled={disabled}
      style={[
        style,
        {
          transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
          transitionProperty: 'transform, box-shadow',
          transitionDuration: isResting ? '0.45s' : '0.1s',
          transitionTimingFunction: isResting ? 'cubic-bezier(0.16, 1, 0.3, 1)' : 'ease-out',
          willChange: 'transform',
        } as any,
      ]}
      {...({
        onMouseMove: handleMouseMove,
        onMouseLeave: handleMouseLeave,
      } as any)}
    >
      {children}
    </TouchableOpacity>
  );
};
