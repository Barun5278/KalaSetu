import React, { useState, useEffect } from 'react';
import {
  Image,
  ImageProps,
  ImageSourcePropType,
  Platform,
} from 'react-native';

interface CraftImageProps extends Omit<ImageProps, 'source'> {
  source: ImageSourcePropType;
  fallbackSource?: ImageSourcePropType;
}

/**
 * Resilient, performance-optimized craft image component.
 * - Enables native browser lazy-loading on Web (`loading="lazy"`, `decoding="async"`).
 * - Automatically falls back to a bundled local craft photo if a backend URL fails.
 */
export const CraftImage: React.FC<CraftImageProps> = ({
  source,
  fallbackSource,
  onError,
  ...rest
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [typeof source === 'object' && source !== null && 'uri' in source ? (source as any).uri : source]);

  const effectiveSource = failed && fallbackSource ? fallbackSource : source;

  return (
    <Image
      {...rest}
      source={effectiveSource}
      {...(Platform.OS === 'web' ? ({ loading: 'lazy', decoding: 'async' } as any) : {})}
      onError={(e) => {
        if (!failed && fallbackSource) {
          setFailed(true);
        }
        onError?.(e);
      }}
    />
  );
};
