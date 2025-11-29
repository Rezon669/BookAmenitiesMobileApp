import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BookSlot from "./BookSlot";
import MyBookings from "./MyBookings";

export default function Dashboard({ navigation }) {
  const [activeTab, setActiveTab] = useState("book");

  const handleLogout = async () => {
    const token = await AsyncStorage.getItem("token");

    try {
      const response = await fetch("http://192.168.1.2:8080/book-amenities/logout", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      await AsyncStorage.removeItem("userId");
      await AsyncStorage.removeItem("token");

      navigation.replace("Home");

      if (response.ok) {
        Alert.alert("Success", "Logout successful!");
      } else {
        Alert.alert("Warning", "Local logout, server logout failed.");
      }

    } catch (err) {
      await AsyncStorage.removeItem("userId");
      await AsyncStorage.removeItem("token");
      navigation.replace("Home");
      Alert.alert("Error", "Network issue, logged out locally.");
    }
  };

  return (
    <View style={styles.container}>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "book" && styles.activeTab]}
          onPress={() => setActiveTab("book")}
        >
          <Text style={styles.tabText}>Book</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === "myBookings" && styles.activeTab]}
          onPress={() => setActiveTab("myBookings")}
        >
          <Text style={styles.tabText}>My Bookings</Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        {activeTab === "book" ? <BookSlot /> : <MyBookings />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 70, flex: 1, backgroundColor: "#001233", padding: 16 },
  tabContainer: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  tabButton: {
    paddingVertical: 12,
    width: "45%",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 10,
    marginHorizontal: 6,
    alignItems: "center",
  },
  activeTab: { backgroundColor: "#0077ff" },
  tabText: { color: "white", fontSize: 18, fontWeight: "600" },
  logoutButton: {
    alignSelf: "flex-end",
    paddingVertical: 10,
    paddingHorizontal: 18,
    backgroundColor: "red",
    borderRadius: 8,
    marginTop: 12,
  },
  logoutText: { color: "white", fontWeight: "bold" },
  content: { flex: 1, marginTop: 20 },
});
