import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

const API_BASE = "http://65.2.73.226:8080/book-amenities"; // 🔁 change to your IP

export default function MyBookings() {
  const [userId, setUserId] = useState(null);
  const [token, setToken] = useState(null);

  const [activeTab, setActiveTab] = useState("past");
  const [pastBookings, setPastBookings] = useState([]);
  const [currentBookings, setCurrentBookings] = useState([]);
  const [editBooking, setEditBooking] = useState(null);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const amenities = [
    "Swimming Pool",
    "Badminton Court",
    "BasketBall Court",
    "Table Tennis",
    "Convention Hall",
  ];

  // Time slots (same as web)
  const generateTimeSlots = () => {
    const times = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        const HH = h.toString().padStart(2, "0");
        const MM = m.toString().padStart(2, "0");
        times.push(`${HH}:${MM}`);
      }
    }
    return times;
  };
  const timeSlots = generateTimeSlots();

  // Load userId + token once
  useEffect(() => {
    const loadAuth = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem("userId");
        const storedToken = await AsyncStorage.getItem("token");
        setUserId(storedUserId);
        setToken(storedToken);
      } catch (e) {
        setErrorMsg("Failed to read login info");
      }
    };
    loadAuth();
  }, []);

  // After we have userId + token, load bookings
  useEffect(() => {
    if (userId && token) {
      fetchPastBookings(userId, token);
      fetchCurrentBookings(userId, token);
    }
  }, [userId, token]);


  // ===== API CALLS =====

  const fetchPastBookings = async (id = userId, t = token) => {
    try {
      const res = await fetch(`${API_BASE}/booking/past/${id}`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const data = await res.json();
      setPastBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg("Failed to load past bookings");
    }
  };

  const fetchCurrentBookings = async (id = userId, t = token) => {
    try {
      const res = await fetch(`${API_BASE}/booking/upcoming/${id}`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      const data = await res.json();
      setCurrentBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg("Failed to load current bookings");
    }
  };

  const deleteBooking = async (bookingId) => {
    Alert.alert(
      "Confirm",
      "Are you sure you want to delete this booking?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(
                `${API_BASE}/booking/${bookingId}/user/${userId}`,
                {
                  method: "DELETE",
                  headers: { Authorization: `Bearer ${token}` },
                }
              );

              const data = await res.json();
              Alert.alert("Info", data.message || "Booking deleted");
              fetchCurrentBookings();
            } catch (err) {
              Alert.alert("Error", "Failed to delete booking");
            }
          },
        },
      ]
    );
  };

  const handleUpdate = async () => {
    if (!editBooking) return;

    setErrorMsg("");
    setSuccessMsg("");

    const body = {
      userId,
      amenityName: editBooking.amenityName,
      bookingDate: editBooking.bookingDate, // format "dd-MM-yyyy"
      startTime: editBooking.startTime,
      endTime: editBooking.endTime,
    };

    try {
      const res = await fetch(
        `${API_BASE}/booking/${editBooking.bookingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.message || "Failed to update booking");
        return;
      }

      setSuccessMsg("Booking updated successfully");
      setEditBooking(null);
      fetchCurrentBookings();
      setActiveTab("current");
    } catch (err) {
      setErrorMsg("Failed to update booking");
    }
  };

  // ===== RENDER HELPERS =====

  const renderPastBookings = () => (
    <View style={styles.cardContainer}>
      <Text style={styles.sectionTitle}>Past Bookings</Text>
      {pastBookings.length === 0 ? (
        <Text style={styles.emptyText}>No past bookings found.</Text>
      ) : (
        pastBookings.map((b) => (
          <View key={b.bookingId} style={styles.bookingCard}>
            <View>
              <Text style={styles.bookingText}>
                <Text style={styles.bold}>Amenity: </Text>
                {b.amenityName}
              </Text>
              <Text style={styles.bookingText}>
                <Text style={styles.bold}>Date: </Text>
                {b.bookingDate}
              </Text>
              <Text style={styles.bookingText}>
                <Text style={styles.bold}>Time: </Text>
                {b.startTime} - {b.endTime}
              </Text>
            </View>
          </View>
        ))
      )}
    </View>
  );

  const renderCurrentBookings = () => (
    <View style={styles.cardContainer}>
      <Text style={styles.sectionTitle}>Current Bookings</Text>
      {currentBookings.length === 0 ? (
        <Text style={styles.emptyText}>No upcoming bookings found.</Text>
      ) : (
        currentBookings.map((b) => (
          <View key={b.bookingId} style={styles.bookingCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bookingText}>
                <Text style={styles.bold}>Amenity: </Text>
                {b.amenityName}
              </Text>
              <Text style={styles.bookingText}>
                <Text style={styles.bold}>Date: </Text>
                {b.bookingDate}
              </Text>
              <Text style={styles.bookingText}>
                <Text style={styles.bold}>Time: </Text>
                {b.startTime} - {b.endTime}
              </Text>
            </View>
            <View style={styles.actionColumn}>
              <TouchableOpacity
                onPress={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setEditBooking(b);
                }}
                style={{ marginBottom: 8 }}
              >
                <TouchableOpacity onPress={() => {
                  navigation.navigate("BookSlot", { booking: b });
                }}></TouchableOpacity>
                <Ionicons name="create-outline" size={28} color="#FACC15" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => deleteBooking(b.bookingId)}>
                <Ionicons name="trash-outline" size={28} color="#EF4444" />
              </TouchableOpacity>
            </View>

          </View>
        ))
      )}
    </View>
  );

  const renderEditForm = () => {
    if (!editBooking) return null;

    return (
      <View style={styles.editContainer}>
        <Text style={styles.editTitle}>Edit Booking</Text>

        <Text style={styles.label}>Amenity</Text>
        <TextInput
          style={styles.input}
          value={editBooking.amenityName}
          onChangeText={(val) =>
            setEditBooking({ ...editBooking, amenityName: val })
          }
          placeholder="Amenity name"
          placeholderTextColor="#94a3b8"
        />

        <Text style={styles.label}>Date (dd-MM-yyyy)</Text>
        <TextInput
          style={styles.input}
          value={editBooking.bookingDate}
          onChangeText={(val) =>
            setEditBooking({ ...editBooking, bookingDate: val })
          }
          placeholder="e.g. 25-11-2025"
          placeholderTextColor="#94a3b8"
        />

        <Text style={styles.label}>Start Time (HH:mm)</Text>
        <TextInput
          style={styles.input}
          value={editBooking.startTime}
          onChangeText={(val) =>
            setEditBooking({ ...editBooking, startTime: val })
          }
          placeholder="e.g. 10:30"
          placeholderTextColor="#94a3b8"
        />

        <Text style={styles.label}>End Time (HH:mm)</Text>
        <TextInput
          style={styles.input}
          value={editBooking.endTime}
          onChangeText={(val) =>
            setEditBooking({ ...editBooking, endTime: val })
          }
          placeholder="e.g. 12:30"
          placeholderTextColor="#94a3b8"
        />

        <View style={styles.editButtonsRow}>
          <TouchableOpacity
            style={[styles.mainButton, styles.discardButton]}
            onPress={() => {
              setEditBooking(null);
              setErrorMsg("");
              setSuccessMsg("");
            }}
          >
            <Text style={styles.mainButtonText}>Discard</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mainButton, styles.updateButton]}
            onPress={handleUpdate}
          >
            <Text style={styles.mainButtonText}>Update</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ===== MAIN RENDER =====

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {/* Tabs */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "past" ? styles.tabActive : styles.tabInactive,
          ]}
          onPress={() => {
            setActiveTab("past");
            setEditBooking(null);
          }}
        >
          <Text style={styles.tabText}>Past Bookings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "current" ? styles.tabActive : styles.tabInactive,
          ]}
          onPress={() => {
            setActiveTab("current");
            setEditBooking(null);
          }}
        >
          <Text style={styles.tabText}>Current Bookings</Text>
        </TouchableOpacity>
      </View>

      {/* Error / Success */}
      {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
      {successMsg ? <Text style={styles.successText}>{successMsg}</Text> : null}

      {/* Lists */}
      {!editBooking && activeTab === "past" && renderPastBookings()}
      {!editBooking && activeTab === "current" && renderCurrentBookings()}

      {/* Edit Form */}
      {editBooking && renderEditForm()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#082761ff",
  },
  container: {
    padding: 16,
    paddingTop: 32,
  },
  tabsRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 16,
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginHorizontal: 6,
  },
  tabActive: {
    backgroundColor: "#2563eb",
  },
  tabInactive: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  tabText: {
    color: "#f9fafb",
    fontWeight: "600",
  },
  errorText: {
    color: "#f87171",
    textAlign: "center",
    marginBottom: 8,
  },
  successText: {
    color: "#4ade80",
    textAlign: "center",
    marginBottom: 8,
  },
  cardContainer: {
    marginTop: 12,
    marginBottom: 16,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 16,
    padding: 10,
  },
  sectionTitle: {
    color: "#e5e7eb",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  emptyText: {
    textAlign: "center",
    color: "#cbd5f5",
    paddingVertical: 8,
  },
  bookingCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 10,
    borderRadius: 12,
    marginBottom: 8,
  },
  bookingText: {
    color: "#e5e7eb",
    fontSize: 14,
  },
  bold: {
    fontWeight: "700",
  },
  actionColumn: {
    justifyContent: "space-between",
    marginLeft: 12,
  },
  smallButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 6,
  },
  editButton: {
    backgroundColor: "#facc15",
  },
  deleteButton: {
    backgroundColor: "#ef4444",
  },
  smallButtonText: {
    color: "#0f172a",
    fontWeight: "600",
    fontSize: 12,
  },
  editContainer: {
    marginTop: 24,
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 16,
    borderRadius: 16,
  },
  editTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#e5e7eb",
    textAlign: "center",
    marginBottom: 12,
  },
  label: {
    color: "#cbd5f5",
    marginTop: 8,
    marginBottom: 4,
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(148,163,184,0.7)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    color: "#f9fafb",
    fontSize: 14,
  },
  editButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  mainButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 4,
  },
  discardButton: {
    backgroundColor: "#6b7280",
  },
  updateButton: {
    backgroundColor: "#2563eb",
  },
  mainButtonText: {
    color: "#f9fafb",
    fontWeight: "700",
  },
});
