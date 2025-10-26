import NavPage from "@/components/NavPage";
import CarrotlyLogo from '@/assets/images/carrotly-logo.svg';
import { ScrollView, View, Pressable, Text, Linking, Alert } from "react-native";
import { useFonts } from '@expo-google-fonts/patrick-hand-sc/useFonts';
import { PatrickHandSC_400Regular } from '@expo-google-fonts/patrick-hand-sc/400Regular';
import Feather from '@expo/vector-icons/Feather';
import { useMe } from "@/hooks/MeContextProvider";

const Settings = () => {
  const { logOut } = useMe();
  const [phscLoaded] = useFonts({
    PatrickHandSC_400Regular,
  });

  if (!phscLoaded) {
    return null;
  }

  const handleContactPress = async () => {
    const email = "alegao08@gmail.com";
    const subject = encodeURIComponent("Carrotly App Feedback");
    const mailtoUrl = `mailto:${email}?subject=${subject}`;

    try {
      const supported = await Linking.canOpenURL(mailtoUrl);
      if (supported) {
        await Linking.openURL(mailtoUrl);
      } else {
        Alert.alert("No email app found", "Please set up a mail app on your device.");
      }
    } catch (err) {
      Alert.alert("Error", "Unable to open email client.");
    }
  };

  return (
    <NavPage>
      <ScrollView className="flex flex-col gap-6 px-4">
        <View className="mx-auto w-full items-center -mt-4">
          <CarrotlyLogo />
        </View>

        <View className="mt-2">
          <Pressable
            onPress={handleContactPress}
            className="flex-row items-center gap-3 px-4 py-3"
            style={{
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
              elevation: 2,
            }}
          >
            <Feather name="mail" size={20} color="#000" />
            <Text
              className="text-lg text-black"
              style={{ fontFamily: 'PatrickHandSC_400Regular' }}
            >
              Contact
            </Text>
          </Pressable>
        </View>

        <View>
          <Pressable
            onPress={async () => {
              await logOut();
            }}
            className="flex-row items-center gap-3 px-4 py-3"
            style={{
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
              elevation: 2,
            }}
          >
            <Feather name="log-out" size={20} color="#b91c1c" />
            <Text
              className="text-lg"
              style={{
                color: '#b91c1c',
                fontFamily: 'PatrickHandSC_400Regular',
              }}
            >
              Log Out
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </NavPage>
  );
}

export default Settings;