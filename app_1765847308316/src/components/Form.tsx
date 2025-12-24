import React, { memo } from 'react';
import { View, Text, TextInput, StyleSheet, ViewStyle, TextStyle, TextInputProps } from 'react-native';

interface FormInputProps extends TextInputProps {
  label?: string;
  error?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  containerStyle?: ViewStyle;
  labelStyle?: TextStyle;
  inputStyle?: TextStyle;
  errorStyle?: TextStyle;
}

function Form({
  label,
  error,
  variant = 'primary',
  size = 'md',
  disabled = false,
  containerStyle,
  labelStyle,
  inputStyle,
  errorStyle,
  ...textInputProps
}: FormInputProps) {
  const getInputStyles = (): ViewStyle[] => {
    const baseStyles = [styles.input];
    
    switch (size) {
      case 'sm':
        baseStyles.push(styles.inputSm);
        break;
      case 'lg':
        baseStyles.push(styles.inputLg);
        break;
      default:
        baseStyles.push(styles.inputMd);
    }

    switch (variant) {
      case 'primary':
        baseStyles.push(styles.inputPrimary);
        break;
      case 'secondary':
        baseStyles.push(styles.inputSecondary);
        break;
      case 'outline':
        baseStyles.push(styles.inputOutline);
        break;
      case 'ghost':
        baseStyles.push(styles.inputGhost);
        break;
      case 'danger':
        baseStyles.push(styles.inputDanger);
        break;
    }

    if (disabled) {
      baseStyles.push(styles.inputDisabled);
    }

    if (error) {
      baseStyles.push(styles.inputError);
    }

    if (inputStyle) {
      baseStyles.push(inputStyle);
    }

    return baseStyles;
  };

  const getTextStyles = (): TextStyle[] => {
    const baseStyles = [styles.inputText];

    switch (size) {
      case 'sm':
        baseStyles.push(styles.textSm);
        break;
      case 'lg':
        baseStyles.push(styles.textLg);
        break;
      default:
        baseStyles.push(styles.textMd);
    }

    return baseStyles;
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text 
          style={[styles.label, labelStyle]}
          accessibilityRole="text"
        >
          {label}
        </Text>
      )}
      <TextInput
        {...textInputProps}
        style={getInputStyles()}
        editable={!disabled}
        placeholderTextColor={variant === 'danger' ? '#EF4444' : '#6B7280'}
        accessibilityLabel={label || textInputProps.placeholder}
        accessibilityState={{ disabled }}
      />
      {error && (
        <Text 
          style={[styles.error, errorStyle]}
          accessibilityRole="alert"
          accessibilityLive="polite"
        >
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  input: {
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    width: '100%',
  },
  inputText: {
    color: '#1F2937',
  },
  inputSm: {
    minHeight: 36,
    paddingHorizontal: 10,
  },
  inputMd: {
    minHeight: 44,
    paddingHorizontal: 12,
  },
  inputLg: {
    minHeight: 52,
    paddingHorizontal: 16,
  },
  textSm: {
    fontSize: 14,
  },
  textMd: {
    fontSize: 16,
  },
  textLg: {
    fontSize: 18,
  },
  inputPrimary: {
    backgroundColor: '#F3F4F6',
    borderColor: '#8B5CF6',
  },
  inputSecondary: {
    backgroundColor: '#F9FAFB',
    borderColor: '#6B7280',
  },
  inputOutline: {
    backgroundColor: '#FFFFFF',
    borderColor: '#8B5CF6',
    borderWidth: 2,
  },
  inputGhost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  inputDanger: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  inputDisabled: {
    backgroundColor: '#E5E7EB',
    borderColor: '#D1D5DB',
    opacity: 0.6,
  },
  inputError: {
    borderColor: '#EF4444',
    borderWidth: 2,
  },
  error: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
});

export { Form };
export default memo(Form);
