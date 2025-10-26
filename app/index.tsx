import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useMe } from "@/hooks/MeContextProvider";
import NavPage from "@/components/NavPage";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { MealGoal } from "@/types/Meals";
import Checkbox from "@/components/Checkbox";
import { useFonts } from '@expo-google-fonts/patrick-hand-sc/useFonts';
import { PatrickHandSC_400Regular } from '@expo-google-fonts/patrick-hand-sc/400Regular';
import { NanumPenScript_400Regular } from '@expo-google-fonts/nanum-pen-script/400Regular';
import CarrotlyLogo from '@/assets/images/carrotly-logo.svg';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync().catch(() => { /* ignore if already called */ });

type DayState = {
  calories: number;
}

const Home = () => {
  const { me } = useMe();
  const [dayState, setDayState] = useState<DayState>({
    "calories": 0,
  });
  const [finishedByMeal, setFinishedByMeal] = useState<Record<string, boolean>>({});
  const [goalBundle, setGoalBundle] = useState<MealGoal | null>(null);

  const [phscLoaded] = useFonts({
    PatrickHandSC_400Regular,
  });
  const [npsLoaded] = useFonts({
    NanumPenScript_400Regular
  });

  useEffect(() => {
    const fetchLatestActiveGoal = async () => {
      if (!me?.id) return;

      const { data, error } = await supabase
        .from("meal_goals")
        .select(`
          id,
          created_at,
          meal_goal_groups (
            id,
            name,
            meals (
              id,
              finished,
              recipe:recipes (
                id,
                title,
                steps,
                ingredients,
                calories
              )
            )
          )
        `)
        .eq("user_id", me.id)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle<MealGoal>();

      if (error) {
        console.warn("Failed to load meal goal with groups:", error.message);
        setGoalBundle(null);
      } else {
        setGoalBundle(data ?? null);
      }
    };

    fetchLatestActiveGoal();
  }, [me?.id]);

  useEffect(() => {
    if (!goalBundle) return;
    const next: Record<string, boolean> = {};
    for (const g of goalBundle.meal_goal_groups ?? []) {
      for (const m of g.meals ?? []) {
        next[m.id] = Boolean(m.finished);
        if (next[m.id])
          dayState["calories"] += (m.recipe.calories ?? 0);
      }
    }
    setFinishedByMeal(next);
  }, [goalBundle]);

  if (!phscLoaded || !npsLoaded) {
    return null;
  }

  const toggleFinished = async (mealId: string, calories?: number) => {
    const prev = !!finishedByMeal[mealId];
    const next = !prev;

    setFinishedByMeal((s) => ({ ...s, [mealId]: next }));
    if (next)
      dayState["calories"] += calories ?? 0;
    else
      dayState["calories"] -= calories ?? 0;

    const { error } = await supabase
      .from('meals')
      .update({
        finished: next,
      })
      .eq('id', mealId);

    if (error) {
      setFinishedByMeal((s) => ({ ...s, [mealId]: prev }));
      console.warn('Failed to update meal finished:', error.message);
    }
  };

  return (
    <NavPage>
      <View className="flex flex-row mx-auto w-full items-center bg-black mb-2">
        <View className="-mt-8">
          <CarrotlyLogo />
        </View>
        <View className="flex flex-col gap-2 mt-4">
          <Text className="text-4xl text-white" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
            Hi {me?.user_metadata?.display_name}!
          </Text>
          <Text className="text-xl text-white" style={{ fontFamily: 'PatrickHand_400Regular' }}>
            Happy Healthy Eating!
          </Text>
        </View>
      </View>
      <View className="flex flex-col gap-4 items-center bg-[#F9F8F2]">
        <View className="flex flex-row items-center gap-2">
          <Text className="text-2xl" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
            Here are your eating goals
          </Text>
          <MaterialCommunityIcons name="silverware-fork-knife" size={24} color="black" />
        </View>
        <View className="flex flex-col gap-1">
          <View className="flex items-center justify-center bg-[#4D5C41] rounded-full h-24 w-24 px-2 pt-2">
            <Text
              style={{
                fontFamily: 'NanumPenScript_400Regular',
                fontSize: 80,
                color: 'white',
                textAlign: 'center',
              }}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.5}
            >
              {dayState.calories}
            </Text>
          </View>
          <Text className="text-3xl text-center" style={{ fontFamily: 'NanumPenScript_400Regular' }}>calories</Text>
        </View>
        <Text className="text-2xl" style={{ fontFamily: 'NanumPenScript_400Regular' }}>
          What's on the menu today?
        </Text>
        <View className="flex flex-col gap-4 px-8 mr-auto">
          {(goalBundle?.meal_goal_groups)?.map((group) =>
            (
              <View key={`goal-group-${group.id}`}>
                <Text className="text-4xl font-bold text-left" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
                  {group.name}
                </Text>
                <View className="flex flex-col gap-2">
                  {group.meals.map((meal) => (
                    <View key={meal.id} className="flex flex-row items-center gap-3">
                      <Checkbox
                        checked={!!finishedByMeal[meal.id]}
                        onToggle={() => toggleFinished(meal.id, meal?.recipe.calories)}
                      />
                      <Pressable
                        onPress={() =>
                          router.push({
                            pathname: "/recipe/[recipe_id]",
                            params: { recipe_id: meal.recipe.id.toString() },
                          })
                        }
                      >
                        <Text
                          className="text-2xl"
                          style={{ fontFamily: "NanumPenScript_400Regular" }}
                        >
                          {meal.recipe.title}
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              </View>
            )
          )}
        </View>
      </View>
    </NavPage>
  );
}

export default Home;