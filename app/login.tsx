import { KeyboardAvoidingView, View, Text, TextInput, Pressable } from 'react-native';
import { useForm, useController, Control, FieldValues } from 'react-hook-form';
import { Link } from 'expo-router';
import CarrotlyLogo from '@/assets/images/carrotly-logo.svg';
import { useFonts, PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand';
import { useMe } from '@/hooks/MeContextProvider';
import { useCallback } from 'react';
import * as SplashScreen from 'expo-splash-screen';

type InputProps = {
  name: string;
  placeholder?: string;
  control: Control<FieldValues, any, FieldValues>;
  isSecure?: boolean;
}

const Input = ({ name, control, placeholder, isSecure }: InputProps) => {
  const { field } = useController({
    control,
    defaultValue: '',
    name
  });

  return (
    <TextInput
      style={{ fontFamily: 'PatrickHand_400Regular', backgroundColor: "#D9D9D9"}}
      className="text-2xl p-2"
      placeholderTextColor={"#808080"}
      placeholder={placeholder}
      value={field.value}
      onChangeText={field.onChange}
      secureTextEntry={isSecure ?? false}
    />
  )
}

// TODO(aleena): add this header height stuff later: import { useHeaderHeight } from '@react-navigation/elements';

const Login = () => {
  const { control, handleSubmit } = useForm();
  const { login } = useMe(); 
  const [fontsLoaded] = useFonts({
    PatrickHand_400Regular,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  const onSubmit = async (data: any) => {
    await login(data.email, data.password);
  };

  return (
    <View
      className="flex-1 justify-center items-center bg-white p-6"
      onLayout={onLayoutRootView}
    >
      <KeyboardAvoidingView className="w-full flex flex-col gap-12 mb-24">
        <View className="flex flex-col gap-6">
          <View className="mx-auto">
            <CarrotlyLogo />
          </View>
          <Input name="email" control={control} placeholder="Email" />
          <Input name="password" control={control} placeholder="Password" isSecure={true}/>
          <Link href="/register" style={{ marginTop: 8 }}>
            <Text style={{ color: '#007AFF', textAlign: 'center', textDecorationLine: 'underline', fontSize: 18, fontFamily: 'PatrickHand_400Regular' }}>
              Sign Up
            </Text>
          </Link>
        </View>
        <Pressable
          onPress={handleSubmit(onSubmit)}
          className="bg-[#D9D9D9] mx-auto py-1 px-3"
        >
          <Text className="text-2xl" style={{ fontFamily: 'PatrickHand_400Regular' }}>
            Login
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </View>
  )
}

export default Login;