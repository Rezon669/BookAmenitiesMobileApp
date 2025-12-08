import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useRoute } from "@react-navigation/native";



export default function BookSlot() {
  const [amenityOpen, setAmenityOpen] = useState(false);
  const [amenityName, setAmenityName] = useState(null);
  const route = useRoute();
  const booking = route.params?.booking;

  useEffect(() => {
    if (booking) {
      setAmenityName(booking.amenityName);
      setDate(booking.bookingDate);
      setStartTime(booking.startTime);
      setEndTime(booking.endTime);
      setSlot(booking.slot);
      setRoom(booking.room);
    }
  }, [booking]);


  const [amenityItems, setAmenityItems] = useState([
    { label: "Swimming Pool", value: "Swimming Pool" },
    { label: "Badminton Court", value: "Badminton Court" },
    { label: "BasketBall Court", value: "BasketBall Court" },
    { label: "Table Tennis", value: "Table Tennis" },
    { label: "Convention Hall", value: "Convention Hall" },
    { label: "Guest Rooms", value: "Guest Rooms" },
  ]);

  const [slotOpen, setSlotOpen] = useState(false);
  const [slot, setSlot] = useState(null);
  const [slotItems, setSlotItems] = useState([]);

  useEffect(() => {
    if (amenityName === "Convention Hall") {
      setSlotItems([
        { label: "Slot 1 (03:00 AM - 12:00 PM)", value: "Slot 1" },
        { label: "Slot 2 (03:00 PM - 12:00 AM)", value: "Slot 2" }
      ])
    } else if (amenityName === "Guest Rooms") {
      setSlotItems([
        { label: "Morning (06:00 AM - 06:00 PM)", value: "Morning" },
        { label: "Night (06:00 PM - 06:00 AM)", value: "Night" },
        { label: "Full Day (06:00 AM - 06:00 AM)", value: "Full Day" }
      ]);
    } else {
      setSlotItems([]);
      setSlot(null);
    }
  }, [amenityName]);

  const [roomOpen, setRoomOpen] = useState(false);
  const [room, setRoom] = useState(null);
  const [roomItems, setRoomItems] = useState([
    { label: "Room 1", value: "Room 1" },
    { label: "Room 2", value: "Room 2" },
    { label: "Room 3", value: "Room 3" }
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

    if (!amenityName || !date ||
      (amenityName !== "Convention Hall" && amenityName !== "Guest Rooms" && (!startTime || !endTime)) ||
      (amenityName === "Convention Hall" && !slot) ||
      (amenityName === "Guest Rooms" && !room && !slot)) {
      setErrorMsg("All fields are required");
      setLoading(false);
      return;
    }


    try {
      const response = await fetch("http://65.2.73.226:8080/book-amenities/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId,
          amenityName,
          bookingDate: formatDate(date),
          startTime: amenityName === "Convention Hall" || amenityName === "Guest Rooms" ? null : startTime,
          endTime: amenityName === "Convention Hall" || amenityName === "Guest Rooms" ? null : endTime,
          slot,
          room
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
    <View style={styles.container}>

      <Text style={styles.title}>Book Slot</Text>

      <Text style={styles.label}>Amenity</Text>
      <DropDownPicker
        open={amenityOpen}
        value={amenityName}
        items={amenityItems}
        setOpen={setAmenityOpen}
        setValue={setAmenityName}
        setItems={setAmenityItems}
        zIndex={3000}
        zIndexInverse={1000}
        placeholder="Select Amenity"
        style={styles.dropdown}
        listMode="SCROLLVIEW"
        nestedScrollEnabled={true}
        textStyle={{ color: "white" }}
        dropDownContainerStyle={[
          styles.dropdownContainer,   // merged styles
          { backgroundColor: "#022e52ff" },  // override bg color
        ]}
      />

      <Text style={styles.label}>Date</Text>
      <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
        <Text style={{ color: date ? "#fff" : "#f1ebebff" }}>
          {date ? date : "Select Date"}
        </Text>
      </TouchableOpacity>

      {showDatePicker && (
        <View style={styles.datePickerContainer}>
          <DateTimePicker
            value={new Date()}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "default"}
            onChange={onDateChange}
            minimumDate={new Date(new Date().setHours(0, 0, 0, 0))}
            style={{ transform: [{ scale: 0.8 }] }}
          />
        </View>
      )}

      {amenityName !== "Convention Hall" && amenityName !== "Guest Rooms" && (
        <>
          <Text style={styles.label}>Start Time</Text>
          <DropDownPicker
            open={startOpen}
            value={startTime}
            items={startItems}
            zIndex={2000}
            zIndexInverse={2000}
            setOpen={setStartOpen}
            setValue={setStartTime}
            placeholder="Select Time"
            style={styles.dropdown}
            listMode="SCROLLVIEW"
            nestedScrollEnabled={true}
            textStyle={{ color: "white" }}
            dropDownContainerStyle={[
              styles.dropdownContainer,   // merged styles
              { backgroundColor: "#022e52ff" },  // override bg color
            ]}
          />

          <View style={{ marginBottom: startOpen ? 180 : 10 }} />

          <Text style={styles.label}>End Time</Text>
          <DropDownPicker
            open={endOpen}
            value={endTime}
            items={endItems}
            zIndex={2999}
            zIndexInverse={3000}
            setOpen={setEndOpen}
            setValue={setEndTime}
            placeholder="Select Time"
            style={styles.dropdown}
            listMode="SCROLLVIEW"
            nestedScrollEnabled={true}
            textStyle={{ color: "white" }}
            dropDownContainerStyle={[
              styles.dropdownContainer,   // merged styles
              { backgroundColor: "#022e52ff" },  // override bg color
            ]}
          />
        </>
      )}
      

      {(amenityName === "Convention Hall" || amenityName === "Guest Rooms" ) && (
        <>
        <View style={{ marginBottom: (slotOpen || roomOpen) ? 10 : 10 }} />
          <Text style={styles.label}>Slot</Text>
          <DropDownPicker
            open={slotOpen}
            value={slot}
            items={slotItems}
            zIndex={2000}
            zIndexInverse={2000}
            setOpen={setSlotOpen}
            setValue={setSlot}
            placeholder="Select Slot"
            style={styles.dropdown}
            listMode="SCROLLVIEW"
            nestedScrollEnabled={true}
            textStyle={{ color: "white" }}
            dropDownContainerStyle={[
              styles.dropdownContainer,   // merged styles
              { backgroundColor: "#022e52ff" },  // override bg color
            ]}
          />
        </>
      )}

      {amenityName === "Guest Rooms" && (
        <>
        <View style={{ marginBottom: slotOpen ? 80 : 10 }} />
          <Text style={styles.label}>Room Number</Text>
          <DropDownPicker
            open={roomOpen}
            value={room}
            items={roomItems}
            zIndex={2000}
            zIndexInverse={2000}
            setOpen={setRoomOpen}
            setValue={setRoom}
            placeholder="Select Room Number"
            style={styles.dropdown}
            listMode="SCROLLVIEW"
            nestedScrollEnabled={true}
            textStyle={{ color: "white" }}
            dropDownContainerStyle={[
              styles.dropdownContainer,   // merged styles
              { backgroundColor: "#022e52ff" },  // override bg color
            ]}
          />
        </>
      )}


      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}
      {successMsg ? <Text style={styles.success}>{successMsg}</Text> : null}

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>{loading ? "Booking..." : "Book Now"}</Text>
      </TouchableOpacity>

    </View >
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 50, backgroundColor: "#082761ff", padding: 30 },
  title: { color: "#fff", fontSize: 23, fontWeight: "700", textAlign: "center", marginBottom: 20 },
  label: { color: "#fff", marginTop: 12, fontSize: 16 },
  input: { backgroundColor: "#ffffff22", padding: 12, color: "white", borderRadius: 12, marginTop: 6 },
  dropdown: { backgroundColor: "#ffffff22", borderColor: "#ffffff33", marginTop: 6 },
  dropdownContainer: { backgroundColor: "#f3ededfb", borderColor: "#ffffff33" },
  button: { backgroundColor: "#0077ff", padding: 15, borderRadius: 12, marginTop: 25 },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold", textAlign: "center" },
  error: { color: "red", textAlign: "center", marginTop: 10 },
  datePickerContainer: {
    backgroundColor: "white",
    borderRadius: 10,
    alignSelf: "center",
    width: 320,       // adjust width (300–350 works best)
    height: 300,
    overflow: "hidden",   // adjust height to shrink calendar UI
  },
  success: { color: "lightgreen", textAlign: "center", marginTop: 10 },
});
