import { View } from 'react-native';

export const COLORS: Record<string, string> = { U: '#FFD500', R: '#FF8A00', F: '#00B359', D: '#FFFFFF', L: '#E53935', B: '#2F6BFF' };
// nhìn từ trên xuống; -1 = góc trống
const GRID = [[-1, 47, 46, 45, -1], [36, 0, 1, 2, 11], [37, 3, 4, 5, 10], [38, 6, 7, 8, 9], [-1, 18, 19, 20, -1]];

export default function CaseDiagram({ state, oll, size = 20 }: { state: string; oll: boolean; size?: number }) {
  return (
    <View>
      {GRID.map((row, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {row.map((i, x) => (
            <View key={x} style={{
              width: x % 4 ? size : size / 3, height: y % 4 ? size : size / 3, margin: 1, borderRadius: 2,
              backgroundColor: i < 0 ? 'transparent' : !oll || state[i] === 'U' ? COLORS[state[i]] : '#4A5064',
            }} />
          ))}
        </View>
      ))}
    </View>
  );
}
