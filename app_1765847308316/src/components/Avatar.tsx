import React, { memo, useMemo } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle, Image, ImageSourcePropType } from 'react-native';

interface AvatarProps {
  source?: ImageSourcePropType;
  initials?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

function Avatar({
  source,
  initials,
  variant = 'primary',
  size = 'md',
  style,
}: AvatarProps) {
  const containerStyle = useMemo(() => {
    const baseStyle: ViewStyle[] = [styles.container];
    
    switch (size) {
      case 'sm':
        baseStyle.push(styles.containerSm);
        break;
      case 'lg':
        baseStyle.push(styles.containerLg);
        break;
      default:
        baseStyle.push(styles.containerMd);
    }
    
    switch (variant) {
      case 'primary':
        baseStyle.push(styles.variantPrimary);
        break;
      case 'secondary':
        baseStyle.push(styles.variantSecondary);
        break;
      case 'outline':
        baseStyle.push(styles.variantOutline);
        break;
      case 'ghost':
        baseStyle.push(styles.variantGhost);
        break;
      case 'danger':
        baseStyle.push(styles.variantDanger);
        break;
    }
    
    if (style) {
      baseStyle.push(style);
    }
    
    return baseStyle;
  }, [variant, size, style]);

  const textStyle = useMemo(() => {
    const baseStyle: TextStyle[] = [styles.text];
    
    switch (size) {
      case 'sm':
        baseStyle.push(styles.textSm);
        break;
      case 'lg':
        baseStyle.push(styles.textLg);
        break;
      default:
        baseStyle.push(styles.textMd);
    }
    
    switch (variant) {
      case 'primary':
        baseStyle.push(styles.textPrimary);
        break;
      case 'secondary':
        baseStyle.push(styles.textSecondary);
        break;
      case 'outline':
        baseStyle.push(styles.textOutline);
        break;
      case 'ghost':
        baseStyle.push(styles.textGhost);
        break;
      case 'danger':
        baseStyle.push(styles.textDanger);
        break;
    }
    
    return baseStyle;
  }, [variant, size]);

  const imageStyle = useMemo(() => {
    switch (size) {
      case 'sm':
        return styles.imageSm;
      case 'lg':
        return styles.imageLg;
      default:
        return styles.imageMd;
    }
  }, [size]);

  const displayInitials = useMemo(() => {
    if (!initials) return '';
    return initials.slice(0, 2).toUpperCase();
  }, [initials]);

  return (
    <View
      style={containerStyle}
      accessibilityRole="image"
      accessibilityLabel={initials ? `Avatar for ${initials}` : 'Avatar'}
    >
      {source ? (
        <Image source={source} style={[styles.image, imageStyle]} resizeMode="cover" />
      ) : (
        <Text style={textStyle}>{displayInitials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    minHeight: 44,
    minWidth: 44,
  },
  containerSm: {
    width: 32,
    height: 32,
    borderRadius: 16,
    minHeight: 32,
    minWidth: 32,
  },
  containerMd: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  containerLg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    minHeight: 64,
    minWidth: 64,
  },
  variantPrimary: {
    backgroundColor: '#8B5CF6',
  },
  variantSecondary: {
    backgroundColor: '#6B7280',
  },
  variantOutline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#8B5CF6',
  },
  variantGhost: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  variantDanger: {
    backgroundColor: '#EF4444',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageSm: {
    width: 32,
    height: 32,
  },
  imageMd: {
    width: 44,
    height: 44,
  },
  imageLg: {
    width: 64,
    height: 64,
  },
  text: {
    fontWeight: '600',
  },
  textSm: {
    fontSize: 12,
  },
  textMd: {
    fontSize: 16,
  },
  textLg: {
    fontSize: 24,
  },
  textPrimary: {
    color: '#FFFFFF',
  },
  textSecondary: {
    color: '#FFFFFF',
  },
  textOutline: {
    color: '#8B5CF6',
  },
  textGhost: {
    color: '#8B5CF6',
  },
  textDanger: {
    color: '#FFFFFF',
  },
});

export { Avatar };
export default memo(Avatar);
