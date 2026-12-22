import { useEffect, useRef, useState } from 'react';
import { GestureResponderEvent, Pressable, Text, Vibration, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useKeepAwake } from 'expo-keep-awake';
import { useStore } from '../store';
import { averageOf, best, fmt, Penalty, result } from '../core/stats';
import { Btn, C, confirmDelete, s } from '../ui';

type Phase = 'idle' | 'inspect' | 'holding' | 'ready' | 'running';
const HOLD_MS = 300;

export default function TimerScreen({ onBusy }: { onBusy: (busy: boolean) => void }) {
  useKeepAwake();
  const { scramble, solves, inspection, nextScramble, addSolve, setPenalty, remove, sessions, session } = useStore();
  const [phase, setPhase] = useState<Phase>('idle');
  const [now, setNow] = useState(0);
  const r = useRef({ phase: 'idle' as Phase, start: 0, inspect: 0, ignore: false, penalty: 'OK' as Penalty }).current;
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const go = (p: Phase) => { r.phase = p; setPhase(p); onBusy(p !== 'idle'); };

  const active = phase !== 'idle';
  useEffect(() => () => clearTimeout(hold.current), []);
  useEffect(() => {
    if (!active) return;
    let id = 0;
    const tick = () => { setNow(performance.now()); id = requestAnimationFrame(tick); };
    tick();
    return () => cancelAnimationFrame(id);
  }, [active]);

  const used = r.inspect ? Math.max(0, (now - r.inspect) / 1000) : 0;
  const sec = Math.floor(used);
  useEffect(() => { if (sec === 8 || sec === 12) Vibration.vibrate(); }, [sec]);

  const down = () => {
    if (r.phase === 'running') {
      // performance.now() là đồng hồ đơn điệu, không phụ thuộc render
      addSolve(Math.round(performance.now() - r.start), r.penalty, scramble);
      nextScramble();
      r.ignore = true;
      go('idle');
    } else if (r.phase === 'inspect' || (r.phase === 'idle' && !inspection)) {
      go('holding');
      hold.current = setTimeout(() => go('ready'), HOLD_MS);
    }
  };

  const up = (e: GestureResponderEvent) => {
    // chờ nhấc hết ngón; lọc theo identifier phòng khi touches còn chứa ngón vừa nhấc
    const { touches, changedTouches } = e.nativeEvent;
    if (touches.some((t) => !changedTouches.some((c) => c.identifier === t.identifier))) return;
    if (r.ignore) { r.ignore = false; return; }
    if (r.phase === 'idle' && inspection) {
      r.inspect = performance.now();
      go('inspect');
    } else if (r.phase === 'holding') {
      cancel();
    } else if (r.phase === 'ready') {
      const t = performance.now();
      const u = r.inspect ? (t - r.inspect) / 1000 : 0;
      r.penalty = !r.inspect ? 'OK' : u > inspection + 2 ? 'DNF' : u > inspection ? '+2' : 'OK';
      r.inspect = 0;
      r.start = t;
      go('running');
    }
  };

  const cancel = () => {
    clearTimeout(hold.current);
    r.ignore = false;
    if (r.phase === 'holding' || r.phase === 'ready') go(r.inspect ? 'inspect' : 'idle');
  };

  const last = solves[0];
  const big =
    phase === 'running' ? fmt(Math.floor(Math.max(0, now - r.start) / 10))
    : r.inspect ? (used > inspection + 2 ? 'DNF' : used > inspection ? '+2' : String(Math.ceil(inspection - used)))
    : phase !== 'idle' || !last ? '0.00'
    : fmt(result(last)) + (last.penalty === '+2' ? '+' : '');
  const color = phase === 'holding' ? C.red : phase === 'ready' ? C.green : phase === 'inspect' ? C.accent : C.text;
  const hint =
    phase === 'ready' ? 'Thả tay để bắt đầu'
    : phase === 'running' ? 'Chạm để dừng'
    : phase === 'inspect' || !inspection ? 'Giữ đến khi số chuyển xanh'
    : 'Chạm để bắt đầu inspection';

  return (
    <View style={{ flex: 1 }}>
      {phase !== 'running' && (
        <Pressable style={s.card} onLongPress={() => Clipboard.setStringAsync(scramble)}>
          <Text style={[s.text, { fontSize: scramble.length > 80 ? 15 : 22, lineHeight: scramble.length > 80 ? 22 : 34, textAlign: 'center' }]}>{scramble}</Text>
          <Text style={s.dim}>{sessions.find((x) => x.id === session)?.name}. Giữ để sao chép</Text>
        </Pressable>
      )}
      <View style={{ flex: 1, justifyContent: 'center' }} onTouchStart={down} onTouchEnd={up} onTouchCancel={cancel}>
        <Text numberOfLines={1} adjustsFontSizeToFit
          style={{ color, fontSize: 88, fontWeight: '200', textAlign: 'center', fontVariant: ['tabular-nums'] }}>
          {big}
        </Text>
        <Text style={s.dim}>{hint}</Text>
      </View>
      {phase === 'inspect' && (
        <View style={s.row}><Btn label="Hủy inspection" onPress={() => { r.inspect = 0; go('idle'); }} /></View>
      )}
      {phase === 'idle' && (
        <View>
          <View style={s.row}>
            {last && (['+2', 'DNF'] as const).map((p) => (
              <Btn key={p} label={p} on={last.penalty === p} onPress={() => setPenalty(last.id, last.penalty === p ? 'OK' : p)} />
            ))}
            {last && <Btn label="Xóa" onPress={() => confirmDelete(() => remove(last.id))} />}
            <Btn label="Đổi scramble" onPress={nextScramble} />
          </View>
          <Text style={[s.dim, { marginBottom: 10 }]}>
            Best {fmt(best(solves))}    Ao5 {fmt(averageOf(solves, 5))}    Ao12 {fmt(averageOf(solves, 12))}
          </Text>
        </View>
      )}
    </View>
  );
}
