import PrimaryButton from '@/components/primaryButton';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import InputField from '../components/InputField';


export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

const handleLogin = async () => {
  if (!email || !password) {
    Alert.alert('Error', 'Please enter email and password');
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(
      'https://delivery-navigator.vercel.app/api/auth/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      }
    );

    const data = await response.json();
    console.log(data, 'data');

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Login failed');
    }

    // ✅ SAVE TOKEN
    await AsyncStorage.setItem('token', data.user.token);

    // (optional but recommended)
    await AsyncStorage.setItem('user', JSON.stringify(data.user));

    Alert.alert('Success', 'Login successful');

    // Role-based redirect
    if (data.user.role === 'driver') {
      router.replace('/(tabs)/map');
    } else {
      router.replace('/(tabs)/map');
    }

  } catch (error: any) {
    Alert.alert('Login Failed', error.message);
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={{ flex: 1, backgroundColor: '#4F46E5' }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HERO SECTION */}
        <View
          style={{
            paddingTop: 90,
            paddingHorizontal: 30,
            paddingBottom: 50,
            alignItems: 'center',
          }}
        >
          <Image
            source={require('../assets/images/icon.png')}
            style={{ width: 90, height: 90, marginBottom: 16 }}
          />

          <Text
            style={{
              fontSize: 28,
              fontWeight: '800',
              color: 'white',
            }}
          >
            Welcome Back
          </Text>

          <Text
            style={{
              color: '#E0E7FF',
              marginTop: 8,
              textAlign: 'center',
            }}
          >
            Sign in to continue your deliveries
          </Text>
        </View>

        {/* CARD WRAPPER */}
        <View style={{ paddingHorizontal: 20 }}>
          <View
            style={{
              backgroundColor: 'white',
              borderRadius: 28,
              paddingHorizontal: 22,
              paddingTop: 30,
              paddingBottom: 40,
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 6 },
              elevation: 10,
            }}
          >
            {/* EMAIL */}
            <Label text="Email Address" />
            <View style={{ position: 'relative' }}>
              <Ionicons
                name="mail-outline"
                size={20}
                color="#9CA3AF"
                style={{
                  position: 'absolute',
                  top: 14,
                  left: 12,
                  zIndex: 1,
                }}
              />
              <InputField
                placeholder="example@email.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                style={{ paddingLeft: 42 }}
              />
            </View>

            {/* PASSWORD */}
            <Label text="Password" />
            <View style={{ position: 'relative' }}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#9CA3AF"
                style={{
                  position: 'absolute',
                  top: 14,
                  left: 12,
                  zIndex: 1,
                }}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: 14,
                  zIndex: 1,
                }}
              >
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>

              <InputField
                placeholder="Enter password"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                style={{ paddingLeft: 42, paddingRight: 42 }}
              />
            </View>

            <PrimaryButton
              title={loading ? 'Signing in...' : 'Login'}
              onPress={handleLogin}
              disabled={loading}
            />

            {/* REGISTER LINK */}
            <Text
              style={{
                textAlign: 'center',
                marginTop: 20,
                color: '#4F46E5',
                fontWeight: '600',
              }}
              onPress={() => router.push('/register')}
            >
              Don’t have an account? Create one
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/* ---------- LABEL COMPONENT ---------- */

function Label({ text }: any) {
  return (
    <Text
      style={{
        fontWeight: '600',
        marginBottom: 6,
        marginTop: 14,
        fontSize: 14,
      }}
    >
      {text}
    </Text>
  );
}
