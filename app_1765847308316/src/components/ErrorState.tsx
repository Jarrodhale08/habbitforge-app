import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}

function ErrorState({
  title = 'Something went wrong',
  message = 'An error occurred. Please try again.',
  onRetry,
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon = 'alert-circle-outline',
  style,
}: ErrorStateProps) {
  const containerStyles = [
    styles.container,
    styles[`container_${size}`],
    style,
  ];

  const buttonStyles = [
    styles.button,
    styles[`button_${variant}`],
    styles[`button_${size}`],
    disabled && styles.button_disabled,
  ];

  const textStyles = [
    styles.buttonText,
    styles[`buttonText_${variant}`],
    styles[`buttonText_${size}`],
    disabled && styles.buttonText_disabled,
  ];

  const iconColor = variant === 'danger' ? '#EF4444' : variant === 'ghost' || variant === 'outline' ? '#6B7280' : '#8B5CF6';
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 48 : 40;

  return (
    <View style={containerStyles} accessibilityRole="alert">
      <Ionicons name={icon} size={iconSize} color={iconColor} style={styles.icon} />
      <Text style={styles.title} accessibilityLabel={title}>
        {title}
      </Text>
      <Text style={styles.message} accessibilityLabel={message}>
        {message}
      </Text>
      {onRetry && (
        <TouchableOpacity
          style={buttonStyles}
          onPress={onRetry}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Retry"
          accessibilityState={{ disabled }}
        >
          <Text style={textStyles}>Try Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  container_sm: {
    padding: 16,
  },
  container_md: {
    padding: 24,
  },
  container_lg: {
    padding: 32,
  },
  icon: {
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 24,
  },
  button_sm: {
    minHeight: 36,
    paddingHorizontal: 16,
  },
  button_md: {
    minHeight: 44,
    paddingHorizontal: 24,
  },
  button_lg: {
    minHeight: 52,
    paddingHorizontal: 32,
  },
  button_primary: {
    backgroundColor: '#8B5CF6',
  },
  button_secondary: {
    backgroundColor: '#6B7280',
  },
  button_outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#8B5CF6',
  },
  button_ghost: {
    backgroundColor: 'transparent',
  },
  button_danger: {
    backgroundColor: '#EF4444',
  },
  button_disabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontWeight: '600',
  },
  buttonText_sm: {
    fontSize: 14,
  },
  buttonText_md: {
    fontSize: 16,
  },
  buttonText_lg: {
    fontSize: 18,
  },
  buttonText_primary: {
    color: '#FFFFFF',
  },
  buttonText_secondary: {
    color: '#FFFFFF',
  },
  buttonText_outline: {
    color: '#8B5CF6',
  },
  buttonText_ghost: {
    color: '#8B5CF6',
  },
  buttonText_danger: {
    color: '#FFFFFF',
  },
  buttonText_disabled: {
    opacity: 1,
  },
});

export { ErrorState };
export default memo(ErrorState);
