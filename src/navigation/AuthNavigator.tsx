/**
 * @deprecated This file is part of the legacy React Navigation structure.
 * The application has standardized on Expo Router inside the `app/` folder.
 * This file is retained for reference purposes only and should not be modified or imported.
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import { isLoggedIn } from '../utils/auth';
import MainTabs from './MainTabs';

const Stack = createStackNavigator();

export default function AuthNavigator() {
  const [loading, setLoading] = useState(true);
  const [logged, setLogged] = useState(false);

  useEffect(() => {
    const checkLogin = async () => {
      setLogged(await isLoggedIn());
      setLoading(false);
    };
    checkLogin();
  }, []);

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {logged ? (
          <Stack.Screen name="MainTabs" component={MainTabs} />
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
