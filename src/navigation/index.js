import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { colors } from '../theme';

// Screens
import BillsScreen       from '../screens/BillsScreen';
import BillDetailScreen  from '../screens/BillDetailScreen';
import MembersScreen     from '../screens/MembersScreen';
import MemberDetailScreen from '../screens/MemberDetailScreen';
import RankingsScreen    from '../screens/RankingsScreen';
import TopBillsScreen    from '../screens/TopBillsScreen';
import ProfileScreen     from '../screens/ProfileScreen';
import CollectionScreen  from '../screens/CollectionScreen';
import LootBoxScreen     from '../screens/LootBoxScreen';
import CompareScreen     from '../screens/CompareScreen';

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

const screenOptions = {
  headerStyle:      { backgroundColor: colors.navy, shadowColor: 'transparent', elevation: 0 },
  headerTintColor:  colors.whiteData,
  headerTitleStyle: { fontWeight: '700', fontSize: 16 },
  cardStyle:        { backgroundColor: colors.navy },
};

function BillsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Bills"      component={BillsScreen}      options={{ title: 'Legislation' }} />
      <Stack.Screen name="BillDetail" component={BillDetailScreen} options={{ title: 'Bill' }} />
    </Stack.Navigator>
  );
}

function MembersStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Members"      component={MembersScreen}      options={{ title: 'Members' }} />
      <Stack.Screen name="MemberDetail" component={MemberDetailScreen} options={{ title: 'Member' }} />
      <Stack.Screen name="Compare"      component={CompareScreen}      options={{ title: 'Compare' }} />
    </Stack.Navigator>
  );
}

function RankingsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Rankings" component={RankingsScreen} options={{ title: 'Rankings' }} />
      <Stack.Screen name="TopBills" component={TopBillsScreen} options={{ title: 'Top Bills' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Profile"    component={ProfileScreen}    options={{ title: 'Profile' }} />
      <Stack.Screen name="Collection" component={CollectionScreen} options={{ title: 'My Cards' }} />
      <Stack.Screen name="LootBox"    component={LootBoxScreen}    options={{ title: 'Open Pack' }} />
    </Stack.Navigator>
  );
}

const tabBarIcon = (label) => ({ color, size }) => (
  <Text style={{ color, fontSize: size - 4 }}>
    {label === 'Bills' ? '📋' : label === 'Members' ? '👤' : label === 'Rankings' ? '🏆' : '👤'}
  </Text>
);

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown:     false,
          tabBarStyle:     { backgroundColor: colors.navyData, borderTopColor: colors.blueBright },
          tabBarActiveTintColor:   colors.cyanData,
          tabBarInactiveTintColor: colors.grayChart,
        }}
      >
        <Tab.Screen name="BillsTab"    component={BillsStack}    options={{ title: 'Bills',    tabBarIcon: tabBarIcon('Bills') }} />
        <Tab.Screen name="MembersTab"  component={MembersStack}  options={{ title: 'Members',  tabBarIcon: tabBarIcon('Members') }} />
        <Tab.Screen name="RankingsTab" component={RankingsStack} options={{ title: 'Rankings', tabBarIcon: tabBarIcon('Rankings') }} />
        <Tab.Screen name="ProfileTab"  component={ProfileStack}  options={{ title: 'Profile',  tabBarIcon: tabBarIcon('Profile') }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
