import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Modal } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BookSlot from "./BookSlot";
import MyBookings from "./MyBookings";
import { Ionicons } from "@expo/vector-icons";
import BASE_URL from "../config/env.js"
import GradientScreen from "../components/GradientScreen";

export default function Dashboard({ navigation }) {
  const [activeTab, setActiveTab] = useState("book");
  const [userDetails, setUserDetails] = useState({});
  const [profileVisible, setProfileVisible] = useState(false);

  useEffect(() => {
    loadUserDetails();
  }, []);

  const loadUserDetails = async () => {
    const userId = await AsyncStorage.getItem("userId");
    const token = await AsyncStorage.getItem("token");

    try {
      const res = await fetch(`${BASE_URL}/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setUserDetails(data);
    } catch (err) {
      console.log("Error loading profile", err);
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Logout", style: "destructive", onPress: () => handleLogout() },
      ],
      { cancelable: true }
    );
  };


  const handleLogout = async () => {
    const token = await AsyncStorage.getItem("token");

    try {
      await fetch(`${BASE_URL}/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      await AsyncStorage.removeItem("userId");
      await AsyncStorage.removeItem("token");
      navigation.replace("Home");
      Alert.alert("Success", "Logged out");
    } catch (err) {
      await AsyncStorage.removeItem("userId");
      await AsyncStorage.removeItem("token");
      navigation.replace("Home");
      Alert.alert("Network error", "Logged out locally");
    }
  };

  const confirmDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This will permanently delete your account and all bookings. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteAccount() },
      ],
      { cancelable: true }
    );
  };

  const deleteAccount = async () => {
    const userId = await AsyncStorage.getItem("userId");
    const token = await AsyncStorage.getItem("token");

    try {
      const res = await fetch(
        `${BASE_URL}/user/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        console.log("Delete failed status:", res.status);
        Alert.alert("Error", "Unable to delete account. Please try again.");
        return;
      }

      await AsyncStorage.removeItem("userId");
      await AsyncStorage.removeItem("token");

      Alert.alert("Account deleted", "Your account has been deleted.", [
        {
          text: "OK",
          onPress: () => navigation.replace("Home"),
        },
      ]);
    } catch (err) {
      console.log("Delete account error", err);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };


  return (
    <GradientScreen>
      <View style={styles.container}>

        <Text style={styles.headerTitle}>Dashboard</Text>

        <View style={styles.headerRow}>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity onPress={() => setProfileVisible(true)} style={{ marginRight: 15 }}>
              <Ionicons name="person-circle-outline" size={38} color="white" />
            </TouchableOpacity>
          </View>
          <View style={styles.headerRightIcons}>
            <TouchableOpacity onPress={confirmDeleteAccount} style={{ marginRight: 16 }}>
              <Ionicons name="trash-outline" size={30} color="#c76863ff" />
            </TouchableOpacity>

            <TouchableOpacity onPress={confirmLogout}>
              <Ionicons name="exit-outline" size={30} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        </View>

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

        {/* Content Rendering */}
        <View style={{ flex: 1 }}>
          {activeTab === "book" ? <BookSlot /> : <MyBookings />}
        </View>

        <Modal
          visible={profileVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setProfileVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>
                {userDetails.firstName} {userDetails.lastName}
              </Text>
              <Text style={styles.modalText}>Mobile: {userDetails.mobile}</Text>
              <Text style={styles.modalText}>Block: {userDetails.block}</Text>
              <Text style={styles.modalText}>Flat: {userDetails.flatNumber}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setProfileVisible(false)}
              >
                <Text style={{ color: "white", fontWeight: "600" }}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>


        {/* Logout Button Bottom */}
        {/* <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity> */}
      </View>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 50 },
  headerTitle: { color: "white", fontSize: 24, fontWeight: "700", textAlign: "center" },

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
    width: "90%",
    height: 40,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FF3B30",   // 🔴 red logout button
    borderRadius: 10,
    marginBottom: 20,
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: 300,
    backgroundColor: "#6fabe0",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
  },
  modalText: {
    fontSize: 16,
    marginVertical: 4,
    fontWeight: "500",
  },
  closeButton: {
    backgroundColor: "#0077ff",
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  headerRightIcons: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    alignItems: "center",
  },
});
