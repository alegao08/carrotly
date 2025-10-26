import { Stack } from "expo-router";
import { MeContextProvider } from "@/hooks/MeContextProvider";

export default function RootLayout() {
  return (
    <MeContextProvider>
      <Stack
        screenOptions={{
          animation: "none",
        }}
      />
    </MeContextProvider>
  );
}
