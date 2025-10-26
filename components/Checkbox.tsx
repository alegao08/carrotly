import { Pressable, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const Checkbox = ({
  checked,
  onToggle,
  size = 22,
}: { checked: boolean; onToggle: () => void; size?: number }) => {
  return (
    <Pressable onPress={onToggle} hitSlop={8}>
      <View
        style={{
          width: size, height: size, borderRadius: 6,
          justifyContent: 'center', alignItems: 'center',
          backgroundColor: checked ? '#3E3E3E' : 'transparent',
          borderWidth: checked ? 0 : 2,
          borderColor: '#3E3E3E',
        }}
      >
        {checked ? (
          <MaterialCommunityIcons name="check" size={size - 8} color="white" />
        ) : null}
      </View>
    </Pressable>
  );
};

export default Checkbox;