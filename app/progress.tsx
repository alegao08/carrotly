import CarrotlyLogo from '@/assets/images/carrotly-logo.svg';
import NavPage from '@/components/NavPage';
import { useMe } from '@/hooks/MeContextProvider';
import { ScrollView, View, Text } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';

function formatDaysAgo(dateString?: string): string {
  if (!dateString) return 'many days';
  const givenDate = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - givenDate.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 1) return '1 day';
  return `${diffDays} days`;
}

type DayPoint = { dayKey: string; label: string; calories: number };

const Progress = () => {
  const { me } = useMe();

  const [daily, setDaily] = useState<DayPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      if (!me?.id) return;
      setLoading(true);
      setErr(null);

      try {
        const { data, error } = await supabase
          .from('meal_goals')
          .select(`
            id, created_at,
            meal_goal_groups (
              id,
              meals (
                id, created_at, finished,
                recipes ( id, calories )
              )
            )
          `)
          .eq('user_id', me.id)
          .filter('meal_goal_groups.meals.finished', 'eq', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        const meals: any[] =
          data?.meal_goal_groups?.flatMap((g: any) => g.meals || []) || [];

        const caloriesByDay = new Map<string, number>();
        for (const m of meals) {
          const when =
            m?.completed_at ??
            m?.created_at ??
            null;

          const recipeCalories = Number(m?.recipes?.calories ?? 0);
          if (!when || Number.isNaN(recipeCalories)) continue;

          const d = new Date(when);
          const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
          const prev = caloriesByDay.get(key) ?? 0;
          caloriesByDay.set(key, prev + recipeCalories);
        }

        const points: DayPoint[] = Array.from(caloriesByDay.entries())
          .map(([k, cal]) => {
            const [y, m, d] = k.split('-').map(Number);
            const label = `${m}/${d}`;
            return { dayKey: k, label, calories: cal };
          })
          .sort((a, b) => {
            const [ay, am, ad] = a.dayKey.split('-').map(Number);
            const [by, bm, bd] = b.dayKey.split('-').map(Number);
            return new Date(ay, am - 1, ad).getTime() - new Date(by, bm - 1, bd).getTime();
          });

        setDaily(points);
      } catch (e: any) {
        setErr(e?.message ?? 'Failed to load progress');
        setDaily([]);
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [me?.id]);

  const maxCal = useMemo(
    () => (daily.length ? Math.max(...daily.map(p => p.calories)) : 0),
    [daily]
  );
  const barMaxHeight = 180;

  return (
    <NavPage>
      <ScrollView className="flex flex-col gap-6">
        <View className="mx-auto w-full items-center -mt-4">
          <CarrotlyLogo />
        </View>

        <View className="flex flex-col text-black gap-2">
          <Text className="text-center text-xl" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
            Hi {me?.user_metadata?.display_name}! You've completed
          </Text>
          <Text className="text-center text-4xl" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
            {formatDaysAgo(me?.created_at)}
          </Text>
          <Text className="text-center text-xl" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
            of healthy eating!
          </Text>
          <Text className="text-center text-3xl" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
            Keep it up!
          </Text>
        </View>

        <View className="px-4">
          <Text className="text-xl mb-2" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
            Calories per day
          </Text>

          <View
            className="w-full rounded-xl px-4 py-4"
            style={{ backgroundColor: '#E7E7E8' /* light gray like mock */ }}
          >
            {loading ? (
              <Text style={{ fontFamily: 'PatrickHandSC_400Regular' }}>Loading…</Text>
            ) : err ? (
              <Text className="text-red-600" style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
                {err}
              </Text>
            ) : daily.length === 0 ? (
              <Text style={{ fontFamily: 'PatrickHandSC_400Regular' }}>
                No meals found yet.
              </Text>
            ) : (
              <View className="flex-row items-end justify-between">
                {daily.map((p) => {
                  const h =
                    maxCal > 0 ? Math.max(8, Math.round((p.calories / maxCal) * barMaxHeight)) : 8;

                  return (
                    <View key={p.dayKey} className="items-center mx-1" style={{ flex: 1 }}>
                      <Text
                        className="text-xs"
                        style={{
                          fontFamily: 'PatrickHandSC_400Regular',
                          marginBottom: 4,
                          color: '#3E4C36',
                        }}
                      >
                        {p.calories}
                      </Text>

                      <View
                        style={{
                          height: h,
                          width: 30,
                          backgroundColor: '#3E4C36',
                          borderRadius: 4,
                        }}
                      />

                      <Text
                        className="mt-2 text-sm"
                        style={{ fontFamily: 'PatrickHandSC_400Regular' }}
                      >
                        {p.label}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </NavPage>
  );
};

export default Progress;