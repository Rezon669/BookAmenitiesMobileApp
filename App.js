import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Home from './src/screens/Home';
import Login from './src/screens/Login';
import Dashboard from './src/screens/Dashboard';
import BookSlot from './src/screens/BookSlot';
import MyBookings from './src/screens/MyBookings';
import Signup from './src/screens/Signup';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Home" component={Home}/>
        <Stack.Screen name="Login" component={Login}/>
        <Stack.Screen name="Signup" component={Signup}/>
        <Stack.Screen name="Dashboard" component={Dashboard}/>
        <Stack.Screen name="BookSlot" component={BookSlot}/>
        <Stack.Screen name="MyBookings" component={MyBookings}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
