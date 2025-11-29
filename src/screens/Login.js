import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Login({ navigation }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setErrorMsg("");

    // Frontend validation
    if (!username || !password) {
      setErrorMsg("Username and Password are required");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://192.168.1.2:8080/book-amenities/login", {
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

      // Store values in AsyncStorage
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
    <View style={styles.container}>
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
  );
}

const styles = StyleSheet.create({
  container: { 
    flex:1, 
    justifyContent:"flex-start",
    alignItems:"center",
    backgroundColor:"#001233",
    paddingTop:80,  // Moves login container UP
    padding:20 
  },
  title: { fontSize:30, fontWeight:"bold", color:"white", marginBottom:40 },
  input: { width:"90%", backgroundColor:"#ffffff22", padding:12, marginBottom:15, borderRadius:8, color:"white" },
  button: { backgroundColor:"#0077ff", width:"90%", padding:15, alignItems:"center", borderRadius:8, marginTop:10 },
  buttonText: { color:"white", fontSize:18, fontWeight:"bold" },
  error: { color:"red", marginBottom:10 },
  link: { color:"#4da3ff", marginTop:15 }
});
