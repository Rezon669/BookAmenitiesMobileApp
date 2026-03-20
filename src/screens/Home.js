import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import GradientScreen from "../components/GradientScreen";

export default function HomeScreen({ navigation }) {

  const amenities = [
    { name: "Swimming Pool", img: require("../../assets/images/swimmingpool.jpg") },
    { name: "Badminton Court", img: require("../../assets/images/badminton.jpg") },
    { name: "BasketBall Court", img: require("../../assets/images/basketball.jpg") },
    { name: "Table Tennis", img: require("../../assets/images/tabletennis.jpg") },
    { name: "Convention Hall", img: require("../../assets/images/conventionhall.jpg") },
    { name: "Guest Rooms", img: require("../../assets/images/guestrooms.jpg") },
  ];

  return (
    <GradientScreen>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>Book Your Amenities</Text>

      <View style={styles.row}>
        {amenities.slice(0, 3).map(item => (
          <View style={styles.card} key={item.name}>
            <Image source={item.img} style={styles.image} />
            <Text style={styles.title}>{item.name}</Text>
          </View>
        ))}
      </View>

      <View style={styles.row}>
        {amenities.slice(3, 6).map(item => (
          <View style={styles.card} key={item.name}>
            <Image source={item.img} style={styles.image} />
            <Text style={styles.title}>{item.name}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity 
        style={styles.button} 
        onPress={() => navigation.navigate("Login")}
      >
        <Text style={styles.buttonText}>Book Slot</Text>
      </TouchableOpacity>
    </ScrollView>
  </GradientScreen>
);
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center"   // center content nicely
  },

  header: {
    marginTop: 50,
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 30
  },

  row: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap"
  },

  card: {
    backgroundColor: "#0843e6", // replace invalid CSS
    margin: 10,
    borderRadius: 10,
    width: 150,
    overflow: "hidden"
  },

  image: {
    width: "100%",
    height: 100
  },

  title: {
    textAlign: "center",
    color: "#fff",
    padding: 10,
    fontWeight: "bold"
  },

  button: {
    backgroundColor: "#0843e6",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    width: 200
  },

  buttonText: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center"
  }
});

