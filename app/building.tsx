import { View, Text } from 'react-native';
import { router } from 'expo-router';
import PrimaryButton from '@/components/primaryButton';
import { mockBuilding } from '@/constants/mockData';


export default function BuildingScreen() {
  return (
    <View style={{ padding: 24 }}>
      <Text style={{ fontSize: 24 }}>{mockBuilding?.name}</Text>

      <Text style={{ marginTop: 10, fontWeight: 'bold' }}>Entrances</Text>
      {mockBuilding?.entrances.map((e, i) => (
        <Text key={i}>• {e}</Text>
      ))}

      <Text style={{ marginTop: 10, fontWeight: 'bold' }}>Driver Feedback</Text>
      {mockBuilding?.feedback.map((f, i) => (
        <Text key={i}>• {f}</Text>
      ))}

      <PrimaryButton title="Add Feedback" onPress={() => router.push('/feedback')} />
    </View>
  );
}
