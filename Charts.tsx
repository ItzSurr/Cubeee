import { Text, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { averageOf, fmt, result, Solve } from '../core/stats';
import { C, s } from '../ui';

export default function Charts({ solves }: { solves: Solve[] }) {
  const recent = solves.slice(0, 100).reverse();
  const values = recent.map(result).filter(Number.isFinite);
  if (values.length < 2) return null;
  const min = Math.min(...values), max = Math.max(...values);
  const line = (data: (number | null)[]) => data.flatMap((v, i) =>
    v === null || !Number.isFinite(v) ? [] : [`${(i * 300) / (data.length - 1)},${102 - ((v - min) * 100) / (max - min || 1)}`]).join(' ');
  const rolling = (n: number) => recent.map((_, i) => (i + 1 < n ? null : averageOf(recent.slice(i + 1 - n, i + 1), n)));
  const width = Math.max(1, Math.ceil((max - min) / 1000)) * 100;
  const first = Math.floor(min / width);
  const bins = Array.from({ length: Math.floor(max / width) - first + 1 }, (_, i) => values.filter((v) => Math.floor(v / width) === first + i).length);
  const top = Math.max(...bins);
  return (
    <View style={s.card}>
      <Text style={s.text}>Tiến bộ (100 lần gần nhất)</Text>
      <Svg width="100%" height={140} viewBox="0 0 300 104" preserveAspectRatio="none">
        <Polyline points={line(recent.map(result))} fill="none" stroke={C.dim} strokeWidth={1} />
        <Polyline points={line(rolling(5))} fill="none" stroke={C.accent} strokeWidth={1.5} />
        <Polyline points={line(rolling(12))} fill="none" stroke={C.green} strokeWidth={1.5} />
      </Svg>
      <Text style={s.dim}>Xám: từng lần. Xanh dương: Ao5. Xanh lá: Ao12.</Text>
      <Text style={[s.text, { marginTop: 12 }]}>Phân bố thời gian</Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 90, gap: 3 }}>
        {bins.map((n, i) => <View key={i} style={{ flex: 1, height: (n / top) * 80, backgroundColor: C.accent }} />)}
      </View>
      <Text style={s.dim}>Từ {fmt(first * width)} đến {fmt((first + bins.length) * width)}</Text>
    </View>
  );
}
