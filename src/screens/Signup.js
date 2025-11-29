import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

export default function Signup({ navigation }) {
  const [formData, setFormData] = useState({
    username:"", firstName:"", lastName:"", mobile:"",
    password:"", confirmPassword:""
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
      const res = await fetch("http://192.168.1.2:8080/book-amenities/user", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body:JSON.stringify(formData)
      });

      const data = await res.json();
      

      if (!res.ok) {
        if (data.details) setFieldErrors(data.details);
        // setErrorMsg(data.message);
        setLoading(false);
        return;
      }

      alert("Account created!");
      navigation.navigate("Login");

    } catch (err) {
      setErrorMsg("Network Error");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      
      {["username","firstName","lastName","mobile","password","confirmPassword"].map((item) => (
        <TextInput
          key={item}
          style={styles.input}
          placeholder={item}
          placeholderTextColor="#ccc"
          secureTextEntry={item.includes("password")}
          value={formData[item]}
          onChangeText={(v)=>handleChange(item,v)}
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

      <TouchableOpacity onPress={()=>navigation.navigate("Login")}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{ flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#001233", padding:20 },
  title:{ fontSize:26, fontWeight:"bold", color:"white", marginBottom:25 },
  input:{ backgroundColor:"#ffffff22", width:"90%", padding:12, borderRadius:8, marginBottom:10, color:"white" },
  button:{ backgroundColor:"#0077ff", width:"90%", padding:15, alignItems:"center", borderRadius:8, marginTop:10 },
  buttonText:{ color:"white", fontSize:18, fontWeight:"bold" },
  error:{ color:"red", marginBottom:10 },
  link:{ color:"#4da3ff", marginTop:15 }
});
