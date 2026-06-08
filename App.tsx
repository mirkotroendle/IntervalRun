import React from 'react';
import { Text, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SetupScreen from './app/screens/SetupScreen';
import RunScreen from './app/screens/RunScreen';
import ResultsScreen from './app/screens/ResultsScreen';
import ProgressScreen from './app/screens/ProgressScreen';
import { Colors } from './app/constants/colors';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AktivitaetStack() {
  return (
    <Stack.Navigator
      initialRouteName="Intervalle"
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.textPrimary,
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: Colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="Intervalle"
        component={SetupScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Laufen"
        component={RunScreen}
        options={{ headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen
        name="Auswertung"
        component={ResultsScreen}
        options={{
          title: 'Auswertung',
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarStyle: {
                backgroundColor: Colors.background,
                borderTopColor: Colors.border,
                borderTopWidth: 1,
                paddingTop: 8,
                paddingBottom: 24,
                height: 75,
              },
              tabBarActiveTintColor: Colors.textPrimary,
              tabBarInactiveTintColor: Colors.textMuted,
              tabBarLabelStyle: {
                fontSize: 11,
                fontWeight: '700',
              },
            }}
          >
            <Tab.Screen
              name="Aktivität"
              component={AktivitaetStack}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <Text style={{ fontSize: size, color }}>⚡</Text>
                ),
              }}
            />
            <Tab.Screen
              name="Fortschritt"
              component={ProgressScreen}
              options={{
                tabBarIcon: ({ color, size }) => (
                  <Text style={{ fontSize: size, color }}>📊</Text>
                ),
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
  );
}
