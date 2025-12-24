import React, { memo } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  message?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

function EmptyState({
  icon = 'document-outline',
  title = 'No items found',
  message = 'There are no items to display at this time.',
  variant = 'primary',
  size = 'md',
  style,
}: EmptyStateProps) {
  const containerStyle = [
    styles.container,
    styles[`container_${size}`],
    style,
  ];

  const iconSize = size === 'sm' ? 48 : size === 'lg' ? 80 : 64;
  const iconColor = variant === 'danger' ? '#DC2626' : variant === 'primary' ? '#8B5CF6' : '#6B7280';

  const titleStyle: TextStyle[] = [
    styles.title,
    styles[`title_${size}`],
    styles[`title_${variant}`],
  ];

  const messageStyle: TextStyle[] = [
    styles.message,
    styles[`message_${size}`],
    styles[`message_${variant}`],
  ];

  return (
    <View
      style={containerStyle}
      accessibilityRole="text"
      accessibilityLabel={`${title}. ${message}`}
    >
      <Ionicons name={icon} size={iconSize} color={iconColor} />
      <Text style={titleStyle}>{title}</Text>
      <Text style={messageStyle}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  container_sm: {
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  container_md: {
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  container_lg: {
    paddingHorizontal: 32,
    paddingVertical: 64,
  },
  title: {
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 16,
  },
  title_sm: {
    fontSize: 16,
    marginTop: 12,
  },
  title_md: {
    fontSize: 18,
    marginTop: 16,
  },
  title_lg: {
    fontSize: 22,
    marginTop: 20,
  },
  title_primary: {
    color: '#8B5CF6',
  },
  title_secondary: {
    color: '#6B7280',
  },
  title_outline: {
    color: '#374151',
  },
  title_ghost: {
    color: '#9CA3AF',
  },
  title_danger: {
    color: '#DC2626',
  },
  message: {
    textAlign: 'center',
    marginTop: 8,
  },
  message_sm: {
    fontSize: 13,
    marginTop: 6,
  },
  message_md: {
    fontSize: 14,
    marginTop: 8,
  },
  message_lg: {
    fontSize: 16,
    marginTop: 10,
  },
  message_primary: {
    color: '#A78BFA',
  },
  message_secondary: {
    color: '#9CA3AF',
  },
  message_outline: {
    color: '#6B7280',
  },
  message_ghost: {
    color: '#D1D5DB',
  },
  message_danger: {
    color: '#F87171',
  },
});

export { EmptyState };
export default memo(EmptyState);
