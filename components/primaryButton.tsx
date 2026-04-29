import { TouchableOpacity, Text } from 'react-native';

export default function PrimaryButton({ title, onPress }: any) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: '#1e88e5',
        padding: 14,
        borderRadius: 6,
        marginTop: 10,
      }}
    >
      <Text style={{ color: '#fff', textAlign: 'center', fontWeight: '600' }}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}
