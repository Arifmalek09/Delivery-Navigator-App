import PrimaryButton from '@/components/primaryButton';
import { Ionicons } from '@expo/vector-icons';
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

export default function Register() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!firstName || !lastName || !email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        'https://delivery-navigator.vercel.app/api/auth/register',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Registration failed');
      }

      Alert.alert('Success', 'Account created successfully');
      router.replace('/login');

    } catch (error: any) {
      Alert.alert('Error', error.message);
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
            paddingTop: 80,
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
            Create Account
          </Text>

          <Text
            style={{
              color: '#E0E7FF',
              marginTop: 8,
              textAlign: 'center',
            }}
          >
            Join Smart Delivery today
          </Text>
        </View>

        {/* CARD WRAPPER WITH PROPER PADDING */}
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
            {/* ROLE SELECTION */}


       

            {/* FORM FIELDS */}
            <Label text="First Name" />
            <InputField
              placeholder="Enter first name"
              value={firstName}
              onChangeText={setFirstName}
            />

            <Label text="Last Name" />
            <InputField
              placeholder="Enter last name"
              value={lastName}
              onChangeText={setLastName}
            />

            <Label text="Email Address" />
            <InputField
              placeholder="example@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            <Label text="Password" />
            <InputField
              placeholder="Enter password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <PrimaryButton
              title={loading ? 'Creating account...' : 'Sign Up'}
              onPress={handleRegister}
              disabled={loading}
            />

            <Text
              style={{
                textAlign: 'center',
                marginTop: 20,
                color: '#4F46E5',
                fontWeight: '600',
              }}
              onPress={() => router.push('/login')}
            >
              Already have an account? Login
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
