import React, { memo } from 'react';
import { TextInput, View, Text, StyleSheet, TextInputProps, ViewStyle, TextStyle } from 'react-native';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
}

function Input({
  label,
  error,
  variant = 'primary',
  size = 'md',
  disabled = false,
  containerStyle,
  inputStyle,
  ...textInputProps
}: InputProps) {
  const sizeStyles = {
    sm: {
      height: 36,
      fontSize: 14,
      paddingHorizontal: 12,
    },
    md: {
      height: 44,
      fontSize: 16,
      paddingHorizontal: 16,
    },
    lg: {
      height: 52,
      fontSize: 18,
      paddingHorizontal: 20,
    },
  };

  const variantStyles = {
    primary: {
      borderColor: error ? '#EF4444' : '#8B5CF6',
      borderWidth: 1,
      backgroundColor: '#FFFFFF',
      color: '#1F2937',
    },
    secondary: {
      borderColor: error ? '#EF4444' : '#6B7280',
      borderWidth: 1,
      backgroundColor: '#F9FAFB',
      color: '#1F2937',
    },
    outline: {
      borderColor: error ? '#EF4444' : '#D1D5DB',
      borderWidth: 1,
      backgroundColor: 'transparent',
      color: '#1F2937',
    },
    ghost: {
      borderColor: 'transparent',
      borderWidth: 0,
      backgroundColor: 'transparent',
      color: '#1F2937',
    },
    danger: {
      borderColor: '#EF4444',
      borderWidth: 1,
      backgroundColor: '#FEF2F2',
      color: '#991B1B',
    },
  };

  const currentSizeStyle = sizeStyles[size];
  const currentVariantStyle = variantStyles[variant];

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, error && styles.labelError]}>
          {label}
        </Text>
      )}
      <TextInput
        style={[
          styles.input,
          {
            height: currentSizeStyle.height,
            fontSize: currentSizeStyle.fontSize,
            paddingHorizontal: currentSizeStyle.paddingHorizontal,
            borderColor: currentVariantStyle.borderColor,
            borderWidth: currentVariantStyle.borderWidth,
            backgroundColor: currentVariantStyle.backgroundColor,
            color: currentVariantStyle.color,
          },
          disabled && styles.disabled,
          inputStyle,
        ]}
        editable={!disabled}
        accessibilityLabel={label || textInputProps.placeholder}
        accessibilityHint={error}
        accessibilityState={{ disabled }}
        placeholderTextColor="#9CA3AF"
        {...textInputProps}
      />
      {error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  labelError: {
    color: '#EF4444',
  },
  input: {
    borderRadius: 8,
    fontWeight: '400',
  },
  disabled: {
    opacity: 0.5,
    backgroundColor: '#F3F4F6',
  },
  error: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
});

export { Input };
export default memo(Input);
