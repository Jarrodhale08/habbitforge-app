import React, { memo } from 'react';
import { View, Text, FlatList, StyleSheet, ViewStyle, TextStyle, ListRenderItem } from 'react-native';

interface ListItem {
  id: string;
  [key: string]: any;
}

interface ListProps<T extends ListItem> {
  data: T[];
  renderItem: ListRenderItem<T>;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  emptyMessage?: string;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  showSeparator?: boolean;
  horizontal?: boolean;
  numColumns?: number;
}

function List<T extends ListItem>({
  data,
  renderItem,
  variant = 'primary',
  size = 'md',
  disabled = false,
  emptyMessage = 'No items to display',
  style,
  contentContainerStyle,
  showSeparator = true,
  horizontal = false,
  numColumns = 1,
}: ListProps<T>) {
  const containerStyles = [
    styles.container,
    variant === 'primary' && styles.variantPrimary,
    variant === 'secondary' && styles.variantSecondary,
    variant === 'outline' && styles.variantOutline,
    variant === 'ghost' && styles.variantGhost,
    variant === 'danger' && styles.variantDanger,
    size === 'sm' && styles.sizeSmall,
    size === 'md' && styles.sizeMedium,
    size === 'lg' && styles.sizeLarge,
    disabled && styles.disabled,
    style,
  ];

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer} accessibilityRole="text">
      <Text style={styles.emptyText}>{emptyMessage}</Text>
    </View>
  );

  const renderSeparator = () => {
    if (!showSeparator || horizontal) return null;
    return <View style={styles.separator} />;
  };

  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      style={containerStyles}
      contentContainerStyle={contentContainerStyle}
      ListEmptyComponent={renderEmptyComponent}
      ItemSeparatorComponent={renderSeparator}
      horizontal={horizontal}
      numColumns={horizontal ? undefined : numColumns}
      scrollEnabled={!disabled}
      accessibilityRole="list"
      accessibilityLabel={`List with ${data.length} items`}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  variantPrimary: {
    backgroundColor: '#F3F4F6',
  },
  variantSecondary: {
    backgroundColor: '#E5E7EB',
  },
  variantOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  variantGhost: {
    backgroundColor: 'transparent',
  },
  variantDanger: {
    backgroundColor: '#FEE2E2',
  },
  sizeSmall: {
    padding: 8,
  },
  sizeMedium: {
    padding: 12,
  },
  sizeLarge: {
    padding: 16,
  },
  disabled: {
    opacity: 0.5,
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    minHeight: 200,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export { List };
export type { ListProps, ListItem };
export default memo(List) as typeof List;
