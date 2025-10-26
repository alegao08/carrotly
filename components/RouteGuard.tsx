import { ReactNode, useEffect } from "react";
import { View } from "react-native";

type RouteGuardProps = {
  children: ReactNode;
}

const RouteGuard = ({ children }: RouteGuardProps) => {
  return (
    <View>
      {children}
    </View>
  );
}

export default RouteGuard;