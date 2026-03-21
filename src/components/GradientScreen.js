import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function GradientScreen({ children, contentContainerStyle }) {
  return (
    <LinearGradient
      colors={["#14025b", "#103fb6", "#000000"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.background}
    >
      <View style={[styles.inner, contentContainerStyle || {}]}>
        {children}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  inner: { flex: 1 },
});