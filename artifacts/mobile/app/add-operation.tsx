import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ConfirmDialog from '@/components/ConfirmDialog';
import { useOperations } from '@/contexts/OperationsContext';
import { useColors } from '@/hooks/useColors';
import { OperationType } from '@/types';

const TYPE_OPTIONS: { label: string; sublabel: string; value: OperationType; color: string }[] = [
  { label: 'Income',   sublabel: 'Money received',       value: 'income',  color: '#22C55E' },
  { label: 'Expense',  sublabel: 'Money spent',           value: 'expense', color: '#EF4444' },
  { label: 'Debt',     sublabel: 'Money borrowed',        value: 'debt',    color: '#F97316' },
  { label: 'Lent',     sublabel: 'Money given to others', value: 'lent',    color: '#8B5CF6' },
];

function formatDateInput(date: Date): string {
  return date.toISOString().split('T')[0];
}

export default function AddOperationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { operations, addOperation, updateOperation, deleteOperation } = useOperations();

  const existing = id ? operations.find((o) => o.id === id) : null;
  const isEdit = !!existing;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [type, setType] = useState<OperationType>(existing?.type ?? 'expense');
  const [note, setNote] = useState(existing?.note ?? '');
  const [date, setDate] = useState(
    existing ? formatDateInput(new Date(existing.date)) : formatDateInput(new Date())
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!amount.trim()) e.amount = 'Amount is required';
    else if (isNaN(Number(amount)) || Number(amount) <= 0) e.amount = 'Amount must be greater than 0';
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const op = {
        title: title.trim(),
        amount: Number(amount),
        type,
        note: note.trim() || undefined,
        date: new Date(date).toISOString(),
      };
      if (isEdit && existing) {
        await updateOperation({ ...op, id: existing.id });
      } else {
        await addOperation(op);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!existing) return;
    await deleteOperation(existing.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const webPadTop = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: webPadTop + 12, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Feather name="x" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {isEdit ? 'Edit Operation' : 'New Operation'}
        </Text>
        {isEdit ? (
          <Pressable
            onPress={() => setShowDeleteConfirm(true)}
            style={styles.headerBtn}
          >
            <Feather name="trash-2" size={20} color="#EF4444" />
          </Pressable>
        ) : (
          <Pressable onPress={handleSave} style={styles.headerBtn} disabled={saving}>
            <Feather name="check" size={22} color="#1A237E" />
          </Pressable>
        )}
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>TYPE</Text>
          <View style={styles.typeGrid}>
            {TYPE_OPTIONS.map((opt) => {
              const active = type === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.typeBtn,
                    { borderColor: active ? opt.color : colors.border },
                    active && { backgroundColor: opt.color + '12' },
                  ]}
                  onPress={() => setType(opt.value)}
                >
                  <View style={[styles.typeDot, { backgroundColor: opt.color }]} />
                  <View style={styles.typeLabelWrap}>
                    <Text style={[styles.typeBtnLabel, { color: active ? opt.color : colors.foreground }]}>
                      {opt.label}
                    </Text>
                    <Text style={[styles.typeBtnSub, { color: colors.mutedForeground }]}>
                      {opt.sublabel}
                    </Text>
                  </View>
                  {active && <Feather name="check" size={14} color={opt.color} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>DETAILS</Text>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Title *</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, borderColor: errors.title ? '#EF4444' : colors.border }]}
              value={title}
              onChangeText={(v) => { setTitle(v); setErrors((e) => ({ ...e, title: '' })); }}
              placeholder="e.g. Salary, Groceries"
              placeholderTextColor={colors.mutedForeground}
              returnKeyType="next"
            />
            {errors.title ? <Text style={styles.error}>{errors.title}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Amount *</Text>
            <View style={[styles.amountWrap, { borderColor: errors.amount ? '#EF4444' : colors.border }]}>
              <TextInput
                style={[styles.amountInput, { color: colors.foreground }]}
                value={amount}
                onChangeText={(v) => { setAmount(v); setErrors((e) => ({ ...e, amount: '' })); }}
                placeholder="0"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="decimal-pad"
                returnKeyType="done"
              />
              <Text style={[styles.currency, { color: colors.mutedForeground }]}>DZD</Text>
            </View>
            {errors.amount ? <Text style={styles.error}>{errors.amount}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Date</Text>
            <TextInput
              style={[styles.input, { color: colors.foreground, borderColor: colors.border }]}
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Note (optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea, { color: colors.foreground, borderColor: colors.border }]}
              value={note}
              onChangeText={setNote}
              placeholder="Add a note..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: '#1A237E' }, saving && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Text style={styles.saveBtnText}>{isEdit ? 'Save Changes' : 'Add Operation'}</Text>
        </TouchableOpacity>

        {isEdit && (
          <TouchableOpacity
            style={[styles.deleteBtn, { borderColor: '#EF4444' }]}
            onPress={() => setShowDeleteConfirm(true)}
            activeOpacity={0.8}
          >
            <Feather name="trash-2" size={16} color="#EF4444" />
            <Text style={styles.deleteBtnText}>Delete Operation</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <ConfirmDialog
        visible={showDeleteConfirm}
        title="Delete Operation"
        message={`"${existing?.title}" will be permanently removed and all totals will be recalculated.`}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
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
  headerBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontFamily: 'Inter_700Bold' },
  content: { paddingHorizontal: 20, gap: 16, paddingTop: 8 },
  card: {
    borderRadius: 20,
    padding: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 1 },
  typeGrid: { gap: 8 },
  typeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 13,
    borderWidth: 1.5,
    gap: 10,
  },
  typeDot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  typeLabelWrap: { flex: 1 },
  typeBtnLabel: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  typeBtnSub: { fontSize: 11, fontFamily: 'Inter_400Regular', marginTop: 1 },
  field: { gap: 6 },
  label: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  amountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  amountInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  currency: { fontSize: 14, fontFamily: 'Inter_500Medium', marginLeft: 8 },
  error: { fontSize: 12, color: '#EF4444', fontFamily: 'Inter_400Regular' },
  saveBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#1A237E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontFamily: 'Inter_700Bold' },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 14,
  },
  deleteBtnText: { color: '#EF4444', fontSize: 15, fontFamily: 'Inter_600SemiBold' },
});
