import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import EmptyState from '@/components/EmptyState';
import LineChartView from '@/components/LineChartView';
import OperationItem from '@/components/OperationItem';
import SearchBar from '@/components/SearchBar';
import SegmentedControl from '@/components/SegmentedControl';
import { useOperations } from '@/contexts/OperationsContext';
import { useColors } from '@/hooks/useColors';
import { Operation, TimeFilter } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import {
  filterByTime,
  filterByType,
  groupByDay,
  groupByHour,
  groupByMonth,
} from '@/utils/filters';

const COLOR = '#8B5CF6';

export default function LentScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { operations, deleteOperation } = useOperations();
  const [filter, setFilter] = useState<TimeFilter>('month');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let ops = filterByType(operations, 'lent');
    ops = filterByTime(ops, filter);
    if (search.trim()) {
      ops = ops.filter((o) => o.title.toLowerCase().includes(search.toLowerCase()));
    }
    return ops.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [operations, filter, search]);

  const total = useMemo(() => filtered.reduce((s, o) => s + o.amount, 0), [filtered]);

  const chartData = useMemo(() => {
    const byType = filterByType(operations, 'lent');
    const byTime = filterByTime(byType, filter);
    if (filter === 'today') return groupByHour(byTime);
    if (filter === 'month') return groupByDay(byTime);
    return groupByMonth(byTime);
  }, [operations, filter]);

  const handleEdit = (op: Operation) => {
    router.push({ pathname: '/add-operation', params: { id: op.id } });
  };

  const handleDelete = async (id: string) => {
    await deleteOperation(id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const webPadTop = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: webPadTop + 12, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Money Lent</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>الديون التي لي</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <SegmentedControl value={filter} onChange={setFilter} />

        <View style={[styles.totalCard, { backgroundColor: COLOR + '15' }]}>
          <Text style={[styles.totalLabel, { color: COLOR }]}>Total Money Lent</Text>
          <Text style={[styles.totalAmount, { color: COLOR }]}>{formatCurrency(total)}</Text>
          <Text style={[styles.totalNote, { color: COLOR + 'AA' }]}>
            Deducted from your balance
          </Text>
        </View>

        <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.chartTitle, { color: colors.mutedForeground }]}>
            {filter === 'today' ? 'Today by hour' : filter === 'month' ? 'This month by day' : 'This year by month'}
          </Text>
          <View style={styles.chartWrap}>
            <LineChartView data={chartData} color={COLOR} />
          </View>
        </View>

        <SearchBar value={search} onChange={setSearch} />

        {filtered.length === 0 ? (
          <EmptyState message="No lent money recorded" showButton={false} />
        ) : (
          <View style={[styles.listCard, { backgroundColor: colors.card }]}>
            {filtered.map((op, i) => (
              <View key={op.id}>
                <OperationItem
                  operation={op}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                />
                {i < filtered.length - 1 && (
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  headerSub: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  totalCard: { borderRadius: 20, padding: 20, gap: 4, alignItems: 'center' },
  totalLabel: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  totalAmount: { fontSize: 32, fontFamily: 'Inter_700Bold', letterSpacing: -1 },
  totalNote: { fontSize: 11, fontFamily: 'Inter_400Regular', marginTop: 2 },
  chartCard: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  chartTitle: { fontSize: 12, fontFamily: 'Inter_500Medium', marginBottom: 12 },
  chartWrap: { alignItems: 'center' },
  listCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 64 },
});
