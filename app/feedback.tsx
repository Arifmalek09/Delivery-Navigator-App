import { View, Text } from 'react-native';
import { router } from 'expo-router';
import InputField from '@/components/InputField';
import PrimaryButton from '@/components/primaryButton';


export default function FeedbackScreen() {
  return (
    <View style={{ padding: 24 }}>
      <Text style={{ fontSize: 24 }}>Add Driver Feedback</Text>

      <InputField placeholder="Parking / entrance / access tip" />

      <PrimaryButton title="Submit" onPress={() => router.back()} />
    </View>
  );
}
