import PrimaryButton from '@/components/primaryButton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

export default function Feedback() {
  const [feedbackList, setFeedbackList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'entrance' | 'parking' | 'access' | null>(null);

  const handleDelete = async (id: string) => {
  try {
    const token = await AsyncStorage.getItem('token');

    await fetch(`https://delivery-navigator.vercel.app/api/map/recommendation/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // Optimistic update (remove from UI)
    setFeedbackList((prev) => prev.filter((item) => item._id !== id));
  } catch (err) {
    console.log("Delete error:", err);
  }
};


  /* ---------------- FETCH USER FEEDBACK ---------------- */
  const fetchUserFeedback = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch('https://delivery-navigator.vercel.app/api/map/recommendations/user', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setFeedbackList(data.recommendations || []);
    } catch (err) {
      console.log('Error fetching feedback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserFeedback();
  }, []);

  /* ---------------- RENDER ITEM ---------------- */
const renderItem = ({ item }: { item: any }) => (
  <View style={styles.feedbackCard}>
    <Text style={styles.tag}>{item.category?.toUpperCase()}</Text>
    <Text style={{ marginTop: 4 }}>{item.comment}</Text>
    <Text style={styles.user}>
      — {item.driver?.firstName} {item.driver?.lastName} @ {item.building?.name}
    </Text>

    <PrimaryButton
      title="Delete"
      onPress={() => handleDelete(item._id)}
      style={{ marginTop: 10, backgroundColor: '#DC2626' }}
    />
  </View>
);


  /* ---------------- SUBMIT FEEDBACK ---------------- */


  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 12 , marginTop:20 }}>Recommendations</Text>

      {/* ---------- INPUT FIELD ---------- */}


      {/* ---------- LOADING / FEEDBACK LIST ---------- */}
      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 20 }} />
      ) : feedbackList.length === 0 ? (
        <Text style={{ marginTop: 20, color: '#6B7280' }}>No feedback yet.</Text>
      ) : (
        <FlatList
          data={feedbackList}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          style={{ marginTop: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  feedbackCard: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  tag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4F46E5',
  },
  user: {
    marginTop: 6,
    fontSize: 12,
    color: '#6B7280',
  },
});
