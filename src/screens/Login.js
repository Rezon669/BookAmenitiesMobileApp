import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import BASE_URL from "../config/env.js"
import GradientScreen from "../components/GradientScreen";

export default function Login({ navigation }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setErrorMsg("");

    if (!username || !password) {
      setErrorMsg("Username and Password are required");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Invalid username or password");
        setLoading(false);
        return;
      }

      await AsyncStorage.setItem("userId", String(data.userId));
      await AsyncStorage.setItem("token", data.token);

      setLoading(false);
      navigation.replace("Dashboard");

    } catch (err) {
      setErrorMsg("Unable to connect to server");
      setLoading(false);
    }
  };

  return (
    <GradientScreen>
    <View style={styles.container}>
      
      {/* --- Back Icon Button --- */}
      <TouchableOpacity
        style={{ position: "absolute", top: 60, left: 20 }}
        onPress={() => navigation.navigate("Home")}>
        <Ionicons name="arrow-back" size={28} color="white" />
      </TouchableOpacity>

      <Text style={styles.title}>Login</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        placeholderTextColor="#ccc"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#ccc"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>{loading ? "Logging in..." : "Login"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
        <Text style={styles.link}>Don't have an account? Sign Up</Text>
      </TouchableOpacity>
    </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex:1, 
    justifyContent:"flex-start",
    alignItems:"center",
    paddingTop:140,
    padding:20 
  },
  title: { fontSize:30, fontWeight:"bold", color:"white", marginBottom:40 },
  input: { width:"90%", backgroundColor:"#ffffff22", padding:12, marginBottom:15, borderRadius:8, color:"white" },
  button: { backgroundColor:"#0077ff", width:"90%", padding:12, alignItems:"center", borderRadius:8, marginTop:8 },
  buttonText: { color:"white", fontSize:18, fontWeight:"bold" },
  error: { color:"red", marginBottom:10, fontSize:15},
  link: { color:"#c0d6ed", marginTop:15 }
});
