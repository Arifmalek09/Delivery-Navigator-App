import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Landing() {

  useEffect(() => {
  const checkAuth = async () => {
    const token = await AsyncStorage.getItem('token');

    if (token) {
      router.replace('/(tabs)/map');
    }
  };

  checkAuth();
}, []);
  return (
    <View style={{ flex: 1, backgroundColor: '#4F46E5' }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HERO SECTION */}
        <View
          style={{
            paddingTop: 100,
            paddingHorizontal: 30,
            paddingBottom: 70,
            alignItems: 'center',
          }}
        >
          <Image
            source={require('../assets/images/icon.png')}
            style={{ width: 100, height: 100, marginBottom: 20 }}
          />

          <Text
            style={{
              fontSize: 34,
              fontWeight: '800',
              color: 'white',
              textAlign: 'center',
            }}
          >
            Smart Delivery
          </Text>

          <Text
            style={{
              fontSize: 16,
              color: '#E0E7FF',
              textAlign: 'center',
              marginTop: 14,
              lineHeight: 22,
              maxWidth: 320,
            }}
          >
            Smarter parking.
            {'\n'}
            Faster deliveries.
            {'\n'}
            Shared driver intelligence.
          </Text>
        </View>

        {/* WHITE CONTAINER */}
        <View
          style={{
            backgroundColor: 'white',
            borderTopLeftRadius: 40,
            borderTopRightRadius: 40,
            paddingHorizontal: 28,
            paddingTop: 45,
            paddingBottom: 60,
          }}
        >
          {/* STATS SECTION */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 40,
            }}
          >
            <Stat number="250+" label="Buildings" />
            <Stat number="1K+" label="Drivers" />
            <Stat number="5K+" label="Tips Shared" />
          </View>

          {/* FEATURES */}
          <Text
            style={{
              fontSize: 22,
              fontWeight: '700',
              marginBottom: 25,
              textAlign: 'center',
            }}
          >
            Why Choose Us?
          </Text>

          <Feature
            icon="map-outline"
            color="#4F46E5"
            title="Smart Map Navigation"
            description="Access building insights and delivery guidance."
          />

          <Feature
            icon="car-outline"
            color="#F59E0B"
            title="Crowdsourced Parking"
            description="Drivers share real-world parking locations."
          />

          <Feature
            icon="time-outline"
            color="#10B981"
            title="Save Time"
            description="Reduce delays caused by urban congestion."
          />

          {/* HOW IT WORKS */}
          <Text
            style={{
              fontSize: 22,
              fontWeight: '700',
              marginTop: 45,
              marginBottom: 20,
              textAlign: 'center',
            }}
          >
            How It Works
          </Text>

          <Step number="1" text="Search or select a building on the map." />
          <Step number="2" text="View parking and entrance recommendations." />
          <Step number="3" text="Drivers contribute new insights." />

          {/* TESTIMONIALS */}
          <Text
            style={{
              fontSize: 22,
              fontWeight: '700',
              marginTop: 45,
              marginBottom: 20,
              textAlign: 'center',
            }}
          >
            What Drivers Say
          </Text>

          <Testimonial
            text="This app saved me 15 minutes per delivery in busy areas!"
            name="— Ahmed R."
          />

          <Testimonial
            text="Finally a solution for parking chaos in city centers."
            name="— Sarah L."
          />

          {/* CTA SECTION */}
          <View style={{ marginTop: 45 }}>
            <TouchableOpacity
              onPress={() => router.push('/login')}
              style={{
                backgroundColor: '#4F46E5',
                paddingVertical: 18,
                borderRadius: 16,
                marginBottom: 15,
                elevation: 6,
              }}
            >
              <Text
                style={{
                  color: 'white',
                  fontWeight: '700',
                  fontSize: 16,
                  textAlign: 'center',
                }}
              >
                Login
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/register')}
              style={{
                borderWidth: 2,
                borderColor: '#4F46E5',
                paddingVertical: 18,
                borderRadius: 16,
              }}
            >
              <Text
                style={{
                  color: '#4F46E5',
                  fontWeight: '700',
                  fontSize: 16,
                  textAlign: 'center',
                }}
              >
                Create Account
              </Text>
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <Text
            style={{
              textAlign: 'center',
              marginTop: 50,
              color: '#9CA3AF',
              fontSize: 13,
            }}
          >
            Designed for smarter urban logistics
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

/* ---------- COMPONENTS ---------- */

function Feature({ icon, title, description, color }: any) {
  return (
    <View style={{ flexDirection: 'row', marginBottom: 22 }}>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          backgroundColor: '#F3F4F6',
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 14,
        }}
      >
        <Ionicons name={icon} size={22} color={color} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', fontSize: 15 }}>
          {title}
        </Text>
        <Text style={{ color: '#6B7280', marginTop: 4 }}>
          {description}
        </Text>
      </View>
    </View>
  );
}

function Stat({ number, label }: any) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: '#4F46E5' }}>
        {number}
      </Text>
      <Text style={{ fontSize: 13, color: '#6B7280' }}>
        {label}
      </Text>
    </View>
  );
}

function Step({ number, text }: any) {
  return (
    <View style={{ flexDirection: 'row', marginBottom: 14 }}>
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          backgroundColor: '#4F46E5',
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 10,
        }}
      >
        <Text style={{ color: 'white', fontWeight: '700' }}>
          {number}
        </Text>
      </View>
      <Text style={{ flex: 1, color: '#374151' }}>{text}</Text>
    </View>
  );
}

function Testimonial({ text, name }: any) {
  return (
    <View
      style={{
        backgroundColor: '#F9FAFB',
        padding: 16,
        borderRadius: 14,
        marginBottom: 12,
      }}
    >
      <Text style={{ color: '#374151', marginBottom: 8 }}>
        "{text}"
      </Text>
      <Text style={{ fontWeight: '600', color: '#4F46E5' }}>
        {name}
      </Text>
    </View>
  );
}
