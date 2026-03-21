import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BASE_URL from "../config/env.js"
import GradientScreen from "../components/GradientScreen";

export default function Signup({ navigation }) {
  const [formData, setFormData] = useState({
    username: "", firstName: "", lastName: "", block: "", flatNumber: "",  mobile: "",
    password: "", confirmPassword: ""
  });

  const [fieldErrors, setFieldErrors] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setFormData({ ...formData, [key]: value });
    setFieldErrors({});
    setErrorMsg("");
  };

  const handleSignup = async () => {
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg("Passwords do not match");
      return;
    }
    setLoading(true);

    try {
      
      const res = await fetch(`${BASE_URL}/user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        // Field level validation (show near inputs)
        if (data.details) {
          setFieldErrors(data.details);    // For individual field errors
        }

        // General error (single message)
        if (data.message) {
          setErrorMsg(data.message);       // Show top-level error message
        }
        setLoading(false);
        return;
      }

      alert("Account created!");
      navigation.navigate("Login");

    } catch (err) {
      //setLoading(false);
      setErrorMsg("Network Error");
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


      <Text style={styles.title}>Create Account</Text>

      {["username", "firstName", "lastName", "block", "flatNumber", "mobile", "password", "confirmPassword"].map((item) => (
        <TextInput
          key={item}
          style={styles.input}
          placeholder={item}
          placeholderTextColor="#ccc"
          secureTextEntry={item.includes("password")}
          value={formData[item]}
          onChangeText={(v) => handleChange(item, v)}
        />
      ))}

      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
      {Object.keys(fieldErrors).length > 0 &&
        Object.keys(fieldErrors).map((k) => (
          <Text key={k} style={styles.error}>
            {fieldErrors[k]}
          </Text>
        ))
      }

      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        {/* <Text style={styles.buttonText}>Sign Up</Text> */}
        <Text style={styles.buttonText}>{loading ? "Creating..." : "Sign Up"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "flex-start", alignItems: "center", padding: 20, paddingTop: 140 },
  title: { fontSize: 26, fontWeight: "bold", color: "white", marginBottom: 25 },
  input: { backgroundColor: "#ffffff22", width: "90%", padding: 12, borderRadius: 8, marginBottom: 10, color: "white" },
  button: { backgroundColor: "#0077ff", width: "90%", padding: 12, alignItems: "center", borderRadius: 8, marginTop: 8 },
  buttonText: { color: "white", fontSize: 18, fontWeight: "bold" },
  error: { color: "red", marginBottom: 10 },
  link: { color: "#c0d6ed", marginTop: 15 }
});
