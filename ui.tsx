import { Alert, Pressable, StyleSheet, Text } from 'react-native';

export const C = { bg: '#12141A', card: '#1C2029', text: '#F2F4F8', dim: '#8A92A6', accent: '#5B8CFF', red: '#FF5A5F', green: '#3DDC84' };

export const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, padding: 16, margin: 12 },
  text: { color: C.text, fontSize: 16 },
  dim: { color: C.dim, fontSize: 13, textAlign: 'center', marginTop: 6 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, padding: 8 },
  btn: { backgroundColor: C.card, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 18 },
});

export const Btn = ({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) => (
  <Pressable style={[s.btn, on && { backgroundColor: C.accent }]} onPress={onPress}>
    <Text style={s.text}>{label}</Text>
  </Pressable>
);

export const confirmDelete = (onYes: () => void, title = 'Xóa lần giải này?') =>
  Alert.alert(title, undefined, [{ text: 'Giữ lại' }, { text: 'Xóa', style: 'destructive', onPress: onYes }]);
