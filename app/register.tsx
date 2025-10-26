import { KeyboardAvoidingView, View, Text, TextInput, Pressable, Image } from 'react-native';
import { useForm, useController, Control, FieldValues } from 'react-hook-form';
import { useFonts, PatrickHand_400Regular } from '@expo-google-fonts/patrick-hand';
import { useMe } from '@/hooks/MeContextProvider';
import { Alert } from 'react-native';
import CarrotlyLogo from '@/assets/images/carrotly-logo.svg';
import { useState, useCallback } from 'react';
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
      className='text-2xl p-1'
      placeholderTextColor={"#808080"}
      placeholder={placeholder}
      value={field.value}
      onChangeText={field.onChange}
      secureTextEntry={isSecure ?? false}
    />
  )
}

// TODO(aleena): add this header height stuff later: import { useHeaderHeight } from '@react-navigation/elements';

const Register = () => {
  const { control, handleSubmit } = useForm();
  const { signUp } = useMe(); 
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
    if (data.password !== data.confirmPassword) {
      Alert.alert(`Your confirmed password doesn't match your password.`);
      return;
    }

    // TODO(aleena): want to add future support for names in other languages
    if (!data.name || !/^[A-Za-z ]+$/.test(data.name)) {
      Alert.alert('Your name can only contain letters and spaces.');
      return;
    }

    await signUp(data);
  };

  return (
    <View
      className="flex-1 justify-center items-center bg-white p-6"
      onLayout={onLayoutRootView}
    >
      <KeyboardAvoidingView className="w-full flex flex-col gap-12 mb-24">
        <View className="flex flex-col gap-4">
          <View className="flex mx-auto">
            <CarrotlyLogo height={100} />
          </View>
          <Input name="name" control={control} placeholder="Your Name" />
          <Input name="email" control={control} placeholder="Email" />
          <Input name="password" control={control} placeholder="Password" isSecure={true}/>
          <Input name="confirmPassword" control={control} placeholder="Confirm Password" isSecure={true} />
        </View>
        <Pressable
          onPress={handleSubmit(onSubmit)}
          className="bg-[#D9D9D9] mx-auto py-1 px-3"
        >
          <Text className="text-2xl" style={{ fontFamily: 'PatrickHand_400Regular' }}>
            Register
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </View>
  )
}

export default Register;