import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TrackingScreen } from '../screens/TrackingScreen';
import { PlaceSearchScreen } from '../screens/PlaceSearchScreen/PlaceSearchScreen';

export type RootStackParamList = {
  Tracking: undefined;
  PlaceSearch: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F2F2F7' },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="Tracking" component={TrackingScreen} />
        <Stack.Screen 
          name="PlaceSearch" 
          component={PlaceSearchScreen} 
          options={{
            presentation: 'fullScreenModal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
