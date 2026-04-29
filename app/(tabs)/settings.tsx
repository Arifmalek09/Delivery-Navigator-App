import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import InputField from '../../components/InputField';
import PrimaryButton from '../../components/primaryButton';


export default function Settings() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
const [profileLoading, setProfileLoading] = useState(false);
const [passwordLoading, setPasswordLoading] = useState(false);

const fetchUser = async () => {
  try {
    const token = await AsyncStorage.getItem('token');

    if (!token) {
      router.replace('/');
      return;
    }

    const response = await fetch(
      'https://delivery-navigator.vercel.app/api/user/me',
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch user');
    }

    // ✅ Populate inputs
    setFirstName(data.user.firstName || '');
    setLastName(data.user.lastName || '');

  } catch (error: any) {
    Alert.alert('Error', error.message);
  }
};


  const handleUpdateProfile = async () => {
  if (!firstName || !lastName) {
    Alert.alert('Error', 'First name and last name are required');
    return;
  }

  try {
    setProfileLoading(true);

    const token = await AsyncStorage.getItem('token');

    if (!token) {
      Alert.alert('Error', 'User not authenticated');
      return;
    }

    const response = await fetch(
      'https://delivery-navigator.vercel.app/api/user/update-profile',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`, // 🔐 REQUIRED
        },
        body: JSON.stringify({
          firstName,
          lastName,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Profile update failed');
    }

    Alert.alert('Success', data.message || 'Profile updated successfully');

  } catch (error: any) {
    Alert.alert('Error', error.message);
  } finally {
    setProfileLoading(false);
  }
};


const handleChangePassword = async () => {
  if (!currentPassword || !newPassword) {
    Alert.alert('Error', 'Both old and new passwords are required');
    return;
  }

  try {
    setPasswordLoading(true);

    const token = await AsyncStorage.getItem('token');

    if (!token) {
      Alert.alert('Error', 'User not authenticated');
      return;
    }

    const response = await fetch(
      'https://delivery-navigator.vercel.app/api/auth/change-password',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`, // 🔐 REQUIRED
        },
        body: JSON.stringify({
          oldPassword: currentPassword,
          newPassword: newPassword,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Password change failed');
    }

    Alert.alert('Success', data.message || 'Password changed successfully');

    setCurrentPassword('');
    setNewPassword('');

  } catch (error: any) {
    Alert.alert('Error', error.message);
  } finally {
    setPasswordLoading(false);
  }
};


 const handleLogout = () => {
  Alert.alert('Logout', 'Are you sure you want to logout?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Logout',
      style: 'destructive',
      onPress: async () => {
        try {
          // 🔐 Remove stored auth data
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');

          // Optional: clear everything
          // await AsyncStorage.clear();

          router.replace('/');

        } catch (error) {
          Alert.alert('Error', 'Failed to logout properly');
        }
      },
    },
  ]);
};

useEffect(() => {
  fetchUser();
}, []);



  return (
    <View style={{ flex: 1, backgroundColor: '#4F46E5' }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View
          style={{
            paddingTop: 80,
            paddingHorizontal: 30,
            paddingBottom: 40,
          }}
        >
          <Text
            style={{
              fontSize: 28,
              fontWeight: '800',
              color: 'white',
            }}
          >
            Settings
          </Text>

          <Text
            style={{
              color: '#E0E7FF',
              marginTop: 6,
            }}
          >
            Manage your account details
          </Text>
        </View>

        {/* CARD */}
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
            {/* PROFILE SECTION */}
            <SectionTitle title="Profile Information" />

            <Label text="First Name" />
            <InputField
              value={firstName}
              onChangeText={setFirstName}
            />

            <Label text="Last Name" />
            <InputField
              value={lastName}
              onChangeText={setLastName}
            />

            <PrimaryButton
              title={profileLoading ? 'Saving...' : 'Save Changes'}
              onPress={handleUpdateProfile}
              disabled={profileLoading}
            />

            {/* PASSWORD SECTION */}
            <SectionTitle title="Change Password" marginTop />

            <Label text="Current Password" />
            <InputField
              secureTextEntry
              value={currentPassword}
              onChangeText={setCurrentPassword}
            />

            <Label text="New Password" />
            <InputField
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />

            <PrimaryButton
              title={passwordLoading ? 'Updating...' : 'Update Password'}
              onPress={handleChangePassword}
              disabled={passwordLoading}
            />

            {/* LOGOUT */}
            <TouchableOpacity
              onPress={handleLogout}
              style={{
                marginTop: 30,
                paddingVertical: 16,
                borderRadius: 14,
                backgroundColor: '#EF4444',
              }}
            >
              <Text
                style={{
                  textAlign: 'center',
                  fontWeight: '700',
                  color: 'white',
                }}
              >
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/* ---------- REUSABLE UI COMPONENTS ---------- */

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

function SectionTitle({ title, marginTop }: any) {
  return (
    <Text
      style={{
        fontSize: 18,
        fontWeight: '700',
        marginTop: marginTop ? 30 : 0,
        marginBottom: 10,
      }}
    >
      {title}
    </Text>
  );
}
