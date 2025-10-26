import { View, Pressable } from "react-native";
import { ReactNode } from "react";
import { useRouter, usePathname } from "expo-router";
import Entypo from "@expo/vector-icons/Entypo";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

type NavPageProps = {
  children: ReactNode;
};

import "../global.css";

const NavPage = ({ children }: NavPageProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  const tabs = [
    { name: "home", path: "/", Icon: Entypo },
    { name: "book-open", path: "/recipe-book", Icon: Feather },
    { name: "carrot", path: "/progress", Icon: FontAwesome5 },
    { name: "settings", path: "/settings", Icon: Feather },
  ];

  return (
    <View className="flex-1 bg-[#F9F8F2]">
      <View className="flex-1">{children}</View>

      <View className="flex flex-row justify-between bg-black px-2 pb-8 pt-3">
        {tabs.map(({ name, path, Icon }) => (
          <Pressable
            key={`path-${name}`}
            onPress={() => {
              router.replace(path)
            }}
            className="flex-1 items-center justify-center mx-1 rounded-xl"
            style={{
              backgroundColor: isActive(path) ? "#4D5C41" : "black",
              paddingVertical: 8,
            }}
          >
            <Icon
              name={name as any}
              size={32}
              color={isActive(path) ? "white" : "#B0B0B0"}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default NavPage;