import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { useColors } from '@/hooks/useColors';
import { Operation } from '@/types';
import { formatCurrency, formatDate } from '@/utils/formatters';

const TYPE_CONFIG = {
  income: { color: '#22C55E', icon: 'arrow-down-left' as const, label: 'Income' },
  expense: { color: '#EF4444', icon: 'arrow-up-right' as const, label: 'Expense' },
  debt: { color: '#F97316', icon: 'credit-card' as const, label: 'Debt' },
};

interface Props {
  operation: Operation;
  onDelete: (id: string) => void;
  onEdit: (op: Operation) => void;
}

export default function OperationItem({ operation, onDelete, onEdit }: Props) {
  const colors = useColors();
  const config = TYPE_CONFIG[operation.type];
  const swipeableRef = useRef<Swipeable>(null);

  const renderRightActions = (progress: Animated.AnimatedInterpolation<number>) => {
    const translateX = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [80, 0],
    });
    return (
      <Animated.View style={[styles.deleteAction, { transform: [{ translateX }] }]}>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            swipeableRef.current?.close();
            onDelete(operation.id);
          }}
        >
          <Feather name="trash-2" size={20} color="#fff" />
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <Swipeable ref={swipeableRef} renderRightActions={renderRightActions} overshootRight={false}>
      <TouchableOpacity
        style={[styles.container, { backgroundColor: colors.card }]}
        onPress={() => onEdit(operation)}
        activeOpacity={0.75}
      >
        <View style={[styles.iconWrap, { backgroundColor: config.color + '18' }]}>
          <Feather name={config.icon} size={18} color={config.color} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
            {operation.title}
          </Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>
            {formatDate(operation.date)}
          </Text>
        </View>
        <Text style={[styles.amount, { color: config.color }]}>
          {operation.type === 'income' ? '+' : '-'}{formatCurrency(operation.amount)}
        </Text>
      </TouchableOpacity>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  date: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  amount: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  deleteAction: {
    width: 72,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtn: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
