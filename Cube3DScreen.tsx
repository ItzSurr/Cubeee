import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, PanResponder, Text, TextInput, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import * as Clipboard from 'expo-clipboard';
import { COLORS } from '../components/CaseDiagram';
import { apply, caseState, invert, parse, SOLVED } from '../core/cube';
import { project } from '../core/project';
import { Btn, C, s } from '../ui';

const SPEEDS = [0.5, 1, 2, 4];

export default function Cube3DScreen({ alg, from }: { alg: string; from?: string }) {
  const [start, setStart] = useState(() => from ?? (alg ? caseState(alg) : SOLVED));
  const [moves, setMoves] = useState(() => parse(alg));
  const [pos, setPos] = useState(0);
  const [anim, setAnim] = useState<{ move: string; to: number } | null>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [mod, setMod] = useState('');
  const [text, setText] = useState('');
  const [view, setView] = useState({ yaw: -0.6, pitch: 0.5, zoom: 1 });
  const state = useMemo(() => apply(start, moves.slice(0, pos).join(' ')), [start, moves, pos]);

  useEffect(() => {
    if (!anim) return;
    const began = performance.now();
    let id = requestAnimationFrame(function tick() {
      const p = ((performance.now() - began) * speed) / 320;
      if (p < 1) { setT(p); id = requestAnimationFrame(tick); }
      else { setPos(anim.to); setAnim(null); setT(0); }
    });
    return () => cancelAnimationFrame(id);
  }, [anim]);

  const forward = () => { if (!anim && pos < moves.length) setAnim({ move: moves[pos], to: pos + 1 }); };
  const back = () => { if (!anim && pos > 0) { setPlaying(false); setAnim({ move: invert(moves[pos - 1]), to: pos - 1 }); } };
  useEffect(() => {
    if (!playing || anim) return;
    if (pos < moves.length) forward();
    else setPlaying(false);
  }, [playing, anim, pos]);

  const turn = (face: string) => {
    if (anim) return;
    setPlaying(false);
    setMoves([...moves.slice(0, pos), face + mod]);
    setAnim({ move: face + mod, to: pos + 1 });
  };
  const replace = (from: string, list: string[]) => {
    setStart(from); setMoves(list); setPos(0); setAnim(null); setPlaying(false); setT(0);
  };
  const load = () => {
    try { apply(SOLVED, text); replace(state, parse(text)); }
    catch (e) { Alert.alert((e as Error).message); }
  };

  // vuốt để xoay cả khối, hai ngón để phóng to/thu nhỏ
  const last = useRef({ x: 0, y: 0, d: 0 });
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { last.current = { x: 0, y: 0, d: 0 }; },
    onPanResponderMove: (e, g) => {
      const f = e.nativeEvent.touches;
      const d = f.length > 1 ? Math.hypot(f[0].pageX - f[1].pageX, f[0].pageY - f[1].pageY) : 0;
      const l = last.current;
      const dx = g.dx - l.x, dy = g.dy - l.y, k = d && l.d ? d / l.d : 1;
      last.current = { x: g.dx, y: g.dy, d };
      setView((v) => (d ? { ...v, zoom: Math.min(1.8, Math.max(0.6, v.zoom * k)) }
        : { ...v, yaw: v.yaw + dx * 0.01, pitch: v.pitch + dy * 0.01 }));
    },
  })).current;

  const next = anim?.move ?? moves[pos];
  const v = 3 / view.zoom;

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, overflow: 'hidden' }} {...pan.panHandlers}>
        <View style={{ flex: 1 }} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox={`${-v} ${-v} ${2 * v} ${2 * v}`}>
            {project(state, view.yaw, view.pitch, next, anim ? t : 0).map((q) => (
              <Fragment key={q.i}>
                <Polygon points={q.tile} fill="#050608" />
                <Polygon points={q.face} fill={COLORS[q.color]} stroke={q.moving ? '#FF4FD8' : 'none'} strokeWidth={0.05} />
              </Fragment>
            ))}
          </Svg>
        </View>
      </View>
      <Text style={[s.text, { textAlign: 'center', paddingHorizontal: 12 }]} numberOfLines={3}
        onLongPress={() => Clipboard.setStringAsync(moves.join(' '))}>
        {moves.map((m, i) => (
          <Text key={i} onPress={() => { setPlaying(false); setAnim(null); setT(0); setPos(i + 1); }} style={{ color: i === pos ? '#FF4FD8' : i < pos ? C.dim : C.text }}>{m} </Text>
        ))}
      </Text>
      <Text style={s.dim}>Bước {pos}/{moves.length}. Chạm một nước để nhảy tới, giữ để sao chép.</Text>
      <View style={s.row}>
        <Btn label="Lùi" onPress={back} />
        <Btn label={playing ? 'Dừng' : 'Phát'} on={playing} onPress={() => setPlaying(!playing)} />
        <Btn label="Tiến" onPress={() => { setPlaying(false); forward(); }} />
        <Btn label={`×${speed}`} onPress={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} />
        <Btn label="Reset" onPress={() => replace(SOLVED, [])} />
      </View>
      <View style={s.row}>
        {['R', 'L', 'U', 'D', 'F', 'B', 'M', 'E', 'S', 'x', 'y', 'z'].map((f) => (
          <Btn key={f} label={f + mod} onPress={() => turn(f)} />
        ))}
        {["'", '2'].map((m) => (
          <Btn key={m} label={m} on={mod === m} onPress={() => setMod(mod === m ? '' : m)} />
        ))}
      </View>
      <View style={s.row}>
        <TextInput value={text} onChangeText={setText} autoCorrect={false} autoCapitalize="none"
          placeholder="Nhập công thức" placeholderTextColor={C.dim} style={[s.btn, s.text, { flex: 1 }]} />
        <Btn label="Nạp" onPress={load} />
      </View>
    </View>
  );
}
