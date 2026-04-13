import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import DashboardScreen from '../screens/main/DashboardScreen';
import CameraScreen from '../screens/main/CameraScreen';
import PlanYourWayScreen from '../screens/main/PlanYourWayScreen';
import TripsScreen from '../screens/main/TripsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import { colors } from '../theme';
import type { MainTabParamList } from '../types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function TabIcon({
  focused,
  size,
  activeIcon,
  inactiveIcon,
}: {
  focused: boolean;
  size: number;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
}) {
  return focused ? (
    <View style={styles.activeIconWrap}>
      <Ionicons name={activeIcon} size={size} color={colors.violet[600]} />
    </View>
  ) : (
    <Ionicons name={inactiveIcon} size={size} color={colors.gray[400]} />
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.violet[600],
        tabBarInactiveTintColor: colors.gray[400],
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} activeIcon="home" inactiveIcon="home-outline" />
          ),
        }}
      />
      <Tab.Screen
        name="Camera"
        component={CameraScreen}
        options={{
          tabBarLabel: 'Snap',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} activeIcon="camera" inactiveIcon="camera-outline" />
          ),
        }}
      />
      <Tab.Screen
        name="PlanYourWay"
        component={PlanYourWayScreen}
        options={{
          tabBarLabel: 'Plan',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} activeIcon="compass" inactiveIcon="compass-outline" />
          ),
        }}
      />
      <Tab.Screen
        name="Trips"
        component={TripsScreen}
        options={{
          tabBarLabel: 'Trips',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} activeIcon="map" inactiveIcon="map-outline" />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused, size }) => (
            <TabIcon focused={focused} size={size} activeIcon="person" inactiveIcon="person-outline" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 88,
    paddingTop: 8,
    paddingBottom: 28,
    backgroundColor: colors.white,
    borderTopWidth: 0,
    elevation: 12,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  activeIconWrap: {
    backgroundColor: colors.violet[50],
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
