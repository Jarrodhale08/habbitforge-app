import React, { memo } from 'react';
import { View, StyleSheet, ViewStyle, ActivityIndicator } from 'react-native';

interface LoadingSpinnerProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

function LoadingSpinner({
  variant = 'primary',
  size = 'md',
  style,
}: LoadingSpinnerProps) {
  const getColor = (): string => {
    switch (variant) {
      case 'primary':
        return '#8B5CF6';
      case 'secondary':
        return '#6B7280';
      case 'outline':
        return '#8B5CF6';
      case 'ghost':
        return '#6B7280';
      case 'danger':
        return '#EF4444';
      default:
        return '#8B5CF6';
    }
  };

  const getSize = (): 'small' | 'large' => {
    switch (size) {
      case 'sm':
        return 'small';
      case 'lg':
        return 'large';
      case 'md':
      default:
        return 'small';
    }
  };

  const getContainerSize = (): number => {
    switch (size) {
      case 'sm':
        return 44;
      case 'md':
        return 60;
      case 'lg':
        return 80;
      default:
        return 60;
    }
  };

  return (
    <View
      style={[
        styles.container,
        { minHeight: getContainerSize(), minWidth: getContainerSize() },
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
    >
      <ActivityIndicator size={getSize()} color={getColor()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export { LoadingSpinner };
export default memo(LoadingSpinner);
