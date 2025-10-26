import { View, Text, ScrollView, useWindowDimensions, Pressable, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from 'react';
import { Recipe } from "@/types/Meals";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useMe } from "@/hooks/MeContextProvider";
import { useFonts } from '@expo-google-fonts/patrick-hand-sc/useFonts';
import { PatrickHandSC_400Regular } from '@expo-google-fonts/patrick-hand-sc/400Regular';
import { NanumPenScript_400Regular } from '@expo-google-fonts/nanum-pen-script/400Regular';

const RecipePage = () => {
  const { recipe_id } = useLocalSearchParams<{ recipe_id: string }>();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const { height } = useWindowDimensions();
  const { me } = useMe();
  const [saved, setSaved] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [checkLoading, setCheckLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchRecipe = async () => {
      const { data, error } = await supabase
        .from("recipes")
        .select("id, title, steps, ingredients, calories, recipe_img_url")
        .eq("id", recipe_id)
        .single();

      if (!error) setRecipe(data);
      else console.warn(error.message);
    };
    fetchRecipe();
  }, [recipe_id]);

  useEffect(() => {
    const checkSaved = async () => {
      if (!me?.id || !recipe_id) {
        setSaved(false);
        setCheckLoading(false);
        return;
      }
      setCheckLoading(true);
      const rid = Number(recipe_id);
      const { data, error } = await supabase
        .from("user_recipes")
        .select("id")
        .eq("user_id", me.id)
        .eq("recipe_id", rid)
        .maybeSingle();

      if (error) {
        console.warn("Failed to check saved recipe:", error.message);
        setSaved(false);
      } else {
        setSaved(!!data);
      }
      setCheckLoading(false);
    };
    checkSaved();
  }, [me?.id, recipe_id]);

  const handleSave = async () => {
    if (!me?.id || !recipe?.id || saved) return;
    setSaving(true);

    setSaved(true);
    const { error } = await supabase
      .from("user_recipes")
      .insert({
        user_id: me.id,
        recipe_id: recipe.id,
      });

    if (error) {
      setSaved(false);
      console.warn("Failed to save recipe:", error.message);
    }
    setSaving(false);
  };

  const [phscLoaded] = useFonts({
    PatrickHandSC_400Regular,
  });
  const [npsLoaded] = useFonts({
    NanumPenScript_400Regular
  });

  if (!phscLoaded || !npsLoaded) {
    return null;
  }

  return (
    <ScrollView>
      <View className="flex flex-row flex-1">
        <View className="flex flex-col gap-4 p-4 flex-1 max-w-[50%]" style={{ minHeight: height }}>
          <View className="overflow-hidden">
            {!!recipe?.recipe_img_url && (
              <Image
                source={recipe.recipe_img_url}
                style={{
                  width: 180, height: 300, borderRadius: 20,
                  shadowColor: "#000",
                  shadowOpacity: 0.3,
                  shadowRadius: 6,
                  shadowOffset: { width: 0, height: 4 }
                }}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
            )}
          </View>
          <View className="flex flex-col gap-2">
            {recipe?.steps?.map((step, stepNum) => (
              <Text key={`recipe-step-${stepNum}`} className="text-xl" style={{ fontFamily: 'NanumPenScript_400Regular' }}>
                {stepNum + 1}. {step}
              </Text>
            ))}
          </View>
        </View>

        <View className="bg-[#4D5C41] flex-col flex-1 max-w-[50%] p-6" style={{ minHeight: height }}>
          <Pressable
            onPress={handleSave}
            disabled={saving || checkLoading || saved || !me?.id || !recipe?.id}
            className="flex flex-row items-center justify-center px-4 py-2 mr-auto mb-4 rounded-full"
            style={{
              backgroundColor: saved ? "#5F7251" : "#F9F8F2",
              opacity: saving || checkLoading || (!me?.id || !recipe?.id) ? 0.7 : 1,
              shadowColor: "#000",
              shadowOpacity: 0.2,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            {checkLoading ? (
              <ActivityIndicator color={saved ? "#FFF" : "#4D5C41"} />
            ) : (
              <>
                <FontAwesome5
                  name="carrot"
                  size={20}
                  color={saved ? "#FFF" : "#4D5C41"}
                  style={{ marginRight: 10 }}
                />
                <Text
                  className="text-left text-xl"
                  style={{
                    color: saved ? "#FFF" : "#4D5C41",
                    fontFamily: "PatrickHandSC_400Regular",
                  }}
                >
                  {saved ? "Recipe saved" : "Save Recipe"}
                </Text>
              </>
            )}
          </Pressable>

          <Text className="text-4xl text-white mb-8" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
            {recipe?.title}
          </Text>

          <View className="flex flex-col gap-2">
            <Text
              className="text-2xl text-white"
              style={{ fontFamily: 'NanumPenScript_400Regular' }}
            >
              Ingredients:
            </Text>
            {recipe?.ingredients?.map((ingredient, ingNum) => (
              <Text
                key={`recipe-ingr-${ingNum}`}
                className="text-xl text-white"
                style={{ fontFamily: 'NanumPenScript_400Regular' }}
              >
                • {ingredient}
              </Text>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default RecipePage;