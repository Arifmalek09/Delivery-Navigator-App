import { TextInput } from 'react-native';

export default function InputField({ style, ...props }: any) {
  return (
    <TextInput
      {...props}
      style={[
        {
          backgroundColor: '#F9FAFB',
          borderRadius: 12,
          padding: 14,
          marginBottom: 14,
          borderWidth: 1,
          borderColor: '#E5E7EB',
          fontSize: 15,
        },
        style,
      ]}
    />
  );
}
