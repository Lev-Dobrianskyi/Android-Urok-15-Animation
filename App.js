import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Animated, Pressable } from 'react-native';

const PRIZES = ['Піца 🍕', 'Автомат по сесії 🎓', 'Котик 🐱', 'Вихідний 😴', 'Шкарпетки 🧦'];

export default function GiftBox() {
  const [prize, setPrize] = useState('?');
  const [showPrize, setShowPrize] = useState(false);
  const busy = useRef(false);

  // ─── 1. Breathing ─────────────────────────────────────────
  const breath = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [breath]);

  const breathScale = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05],
  });

  // ─── 2. Press spring ──────────────────────────────────────
  const press = useRef(new Animated.Value(0)).current;
  const pressScale = press.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.9],
  });

  const handlePressIn = () => {
    if (busy.current) return;
    busy.current = true;
    Animated.spring(press, {
      toValue: 1, friction: 3, tension: 40, useNativeDriver: true,
    }).start();
    busy.current = false;
  };

  const handlePressOut = () => {
    if (busy.current) return;
    busy.current = true;
    Animated.spring(press, {
      toValue: 0, friction: 3, tension: 40, useNativeDriver: true,
    }).start();
    busy.current = false;
  };

  // ─── 3. Tilt ──────────────────────────────────────────────
  const tilt = useRef(new Animated.Value(0)).current;
  const rotate = tilt.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-15deg', '15deg'],
  });

  // ─── 4. Prize ─────────────────────────────────────────────
  const prizeY = useRef(new Animated.Value(0)).current;
  const prizeOpacity = useRef(new Animated.Value(0)).current;
  const prizeScaleAnim = useRef(new Animated.Value(0)).current;

  const prizeTranslateY = prizeY.interpolate({
    inputRange: [0, 1],
    outputRange: [60, 0],
  });
  const prizeScale = prizeScaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });

  // ─── 5. Confetti — 5 SEPARATE values ──────────────────────
  const confetti = useRef(
    Array.from({ length: 5 }, () => new Animated.Value(0))
  ).current;

  // ─── Open ─────────────────────────────────────────────────
  const open = () => {
    if (busy.current) return;
    busy.current = true;

    setShowPrize(false);
    prizeY.setValue(0);
    prizeOpacity.setValue(0);
    prizeScaleAnim.setValue(0);
    confetti.forEach((c) => c.setValue(0));

    Animated.sequence(
      [1, -1, 0.7, -0.7, 0].map((x) =>
        Animated.timing(tilt, { toValue: x, duration: 70, useNativeDriver: true })
      )
    ).start(() => {
      setPrize(PRIZES[Math.floor(Math.random() * PRIZES.length)]);
      setShowPrize(true);

      Animated.parallel([
        Animated.timing(prizeY, {
          toValue: 1, duration: 500, useNativeDriver: true,
        }),
        Animated.timing(prizeOpacity, {
          toValue: 1, duration: 500, useNativeDriver: true,
        }),
        Animated.spring(prizeScaleAnim, {
          toValue: 1, friction: 3, tension: 40, useNativeDriver: true,
        }),
      ]).start();

      Animated.stagger(
        200,
        confetti.map((c) =>
          Animated.sequence([
            Animated.timing(c, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.timing(c, { toValue: 0, duration: 300, useNativeDriver: true }),
          ])
        )
      ).start(() => {
        busy.current = false;
      });
    });
  };

  return (
    <View style={{ alignItems: 'center', gap: 24, paddingVertical: 40 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold' }}>Коробка з сюрпризом</Text>

      {showPrize && (
        <Animated.Text
          style={{
            fontSize: 24,
            opacity: prizeOpacity,
            transform: [{ translateY: prizeTranslateY }, { scale: prizeScale }],
          }}
        >
          {prize}
        </Animated.Text>
      )}

      <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={open}>
        <Animated.View
          style={{
            width: 180,
            height: 180,
            borderRadius: 24,
            backgroundColor: '#be185d',
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: breathScale }, { scale: pressScale }, { rotate }],
          }}
        >
          <Text style={{ fontSize: 90 }}>🎁</Text>
        </Animated.View>
      </Pressable>

      {/* Confetti overlay */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 80,
          left: 0,
          right: 0,
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        {confetti.map((c, i) => (
          <Animated.Text
            key={i}
            style={{
              fontSize: 28,
              opacity: c.interpolate({
                inputRange: [0, 0.2, 0.8, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                {
                  translateY: c.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-100, 120],
                  }),
                },
              ],
            }}
          >
            🎊
          </Animated.Text>
        ))}
      </View>
    </View>
  );
}