import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform } from "react-native";


export default function BookSlot() {
  const [amenityOpen, setAmenityOpen] = useState(false);
  const [amenityName, setAmenityName] = useState(null);
  const [amenityItems, setAmenityItems] = useState([
    { label: "Swimming Pool", value: "Swimming Pool" },
    { label: "Badminton Court", value: "Badminton Court" },
    { label: "BasketBall Court", value: "BasketBall Court" },
    { label: "Table Tennis", value: "Table Tennis" },
    { label: "Convention Hall", value: "Convention Hall" },
  ]);

  const [startOpen, setStartOpen] = useState(false);
  const [startTime, setStartTime] = useState(null);
   const [showDatePicker, setShowDatePicker] = useState(false);
  const [startItems, setStartItems] = useState(
    Array.from({ length: 48 }, (_, i) => {
      const h = String(Math.floor(i / 2)).padStart(2, "0");
      const m = i % 2 === 0 ? "00" : "30";
      return { label: `${h}:${m}`, value: `${h}:${m}` };
    })
  );

  const [endOpen, setEndOpen] = useState(false);
  const [endTime, setEndTime] = useState(null);
  const [endItems, setEndItems] = useState(
    Array.from({ length: 48 }, (_, i) => {
      const h = String(Math.floor(i / 2)).padStart(2, "0");
      const m = i % 2 === 0 ? "00" : "30";
      return { label: `${h}:${m}`, value: `${h}:${m}` };
    })
  );

  const onDateChange = (event, selectedDate) => {
  setShowDatePicker(false);
  if (selectedDate) {
    const d = selectedDate.toISOString().split("T")[0];  // yyyy-mm-dd
    setDate(d);
  }
};


  const [date, setDate] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const formatDate = (input) => {
    const [year, month, day] = input.split("-");
    return `${day}-${month}-${year}`;
  };

  const handleSubmit = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    const userId = await AsyncStorage.getItem("userId");
    const token = await AsyncStorage.getItem("token");

    const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false); // close picker after selecting
    if (selectedDate) {
      const formatted = selectedDate.toISOString().split("T")[0]; // yyyy-mm-dd
      setDate(formatted);
    }
  };

    if (!amenityName || !date || !startTime || !endTime) {
      setErrorMsg("All fields are required");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://192.168.1.2:8080/book-amenities/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId,
          amenityName,
          bookingDate: formatDate(date),
          startTime,
          endTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || "Something went wrong");
        setLoading(false);
        return;
      }

      setSuccessMsg("Slot booked successfully!");
      setLoading(false);
    } catch (err) {
      setErrorMsg("Unable to connect to server");
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">

      <Text style={styles.title}>Book Slot</Text>

      <Text style={styles.label}>Amenity</Text>
      <DropDownPicker
        open={amenityOpen}
        value={amenityName}
        items={amenityItems}
        setOpen={setAmenityOpen}
        setValue={setAmenityName}
        setItems={setAmenityItems}
        placeholder="Select Amenity"
        style={styles.dropdown}
        dropDownContainerStyle={styles.dropdownContainer}
      />

      <Text style={styles.label}>Date</Text>
      <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
        <Text style={{ color: date ? "#fff" : "#f1ebebff" }}>
          {date ? date : "Select Date"}
        </Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          onChange={onDateChange}
          themeVariant="light"
        />
      )}

      <Text style={styles.label}>Start Time</Text>
      <DropDownPicker
        open={startOpen}
        value={startTime}
        items={startItems}
        setOpen={setStartOpen}
        setValue={setStartTime}
        placeholder="Select Time"
        style={styles.dropdown}
        dropDownContainerStyle={styles.dropdownContainer}
      />

      <Text style={styles.label}>End Time</Text>
      <DropDownPicker
        open={endOpen}
        value={endTime}
        items={endItems}
        setOpen={setEndOpen}
        setValue={setEndTime}
        placeholder="Select Time"
        style={styles.dropdown}
        dropDownContainerStyle={styles.dropdownContainer}
      />

      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
      {successMsg ? <Text style={styles.success}>{successMsg}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>{loading ? "Booking..." : "Book Now"}</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#001233", padding: 20 },
  title: { color: "#fff", fontSize: 30, textAlign: "center", marginBottom: 20 },
  label: { color: "#fff", marginTop: 12, fontSize: 16 },
  input: { backgroundColor: "#ffffff22", padding: 12, color: "white", borderRadius: 12, marginTop: 6 },
  dropdown: { backgroundColor: "#ffffff22", borderColor: "#ffffff33", marginTop: 6 },
  dropdownContainer: { backgroundColor: "#f3ededfb", borderColor: "#ffffff33" },
  button: { backgroundColor: "#0077ff", padding: 15, borderRadius: 12, marginTop: 25 },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold", textAlign: "center" },
  error: { color: "red", textAlign: "center", marginTop: 10 },
  success: { color: "lightgreen", textAlign: "center", marginTop: 10 },
});
