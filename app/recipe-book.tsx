import { Pressable, Text, TextInput, View, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { router } from "expo-router";
import NavPage from "@/components/NavPage";
import { Recipe } from "@/types/Meals";
import { supabase } from "@/lib/supabase";
import { useMe } from "@/hooks/MeContextProvider";

enum TabType {
  SEARCH = 1,
  FAVORITED,
}

const DEBOUNCE_MS = 250;

const renderRow = (recipe: Recipe, index?: number) => {
  const bgColor = (index !== undefined) && index % 2 === 0 ? "#F9F8F2" : "#ECEADE";

  return (
    <View
      style={{
        backgroundColor: bgColor,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 8,
        paddingHorizontal: 10,
        marginBottom: 8,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 3,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      }}
    >
      <View style={{ overflow: "hidden" }}>
        <Image
          source={recipe.recipe_img_url}
          style={{
            width: 100,
            height: 60,
            borderRadius: 10,
          }}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          numberOfLines={3}
          style={{
            flexWrap: "wrap",
            fontFamily: "NanumPenScript_400Regular",
            fontSize: 22,
            color: "#222",
          }}
        >
          {recipe.title}
        </Text>
      </View>
    </View>
  );
};

const RecipeBook = () => {
  const { me } = useMe();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState<TabType>(TabType.FAVORITED);

  const [searchRecipes, setSearchRecipes] = useState<Recipe[]>([]);
  const [userRecipes, setUserRecipes] = useState<Recipe[]>([]);

  const [loading, setLoading] = useState(false);            
  const [err, setErr] = useState<string | null>(null);        

  const [favLoading, setFavLoading] = useState(false);      
  const [favErr, setFavErr] = useState<string | null>(null);

  const reqSeqRef = useRef(0);

  const runSearch = async (q: string) => {
    const query = q.trim();
    reqSeqRef.current += 1;
    const mySeq = reqSeqRef.current;

    if (!query) {
      setSearchRecipes([]);
      setErr(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setErr(null);

    try {
      const { data, error } = await supabase
        .from("recipes")
        .select("id, title, steps, ingredients, calories, recipe_img_url")
        .ilike("title", `%${query}%`)
        .limit(25);

      if (mySeq !== reqSeqRef.current) return;
      if (error) throw error;

      setSearchRecipes((data as Recipe[]) ?? []);
    } catch (e: any) {
      setSearchRecipes([]);
      setErr(e?.message ?? "Search failed");
    } finally {
      if (mySeq === reqSeqRef.current) setLoading(false);
    }
  };

  const handleSearchSubmit = () => runSearch(searchQuery);

  useEffect(() => {
    const id = setTimeout(() => {
      if (selectedTab === TabType.SEARCH) runSearch(searchQuery);
    }, DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [searchQuery, selectedTab]);

  const loadFavorites = async () => {
    if (!me?.id) {
      setUserRecipes([]);
      return;
    }
    setFavLoading(true);
    setFavErr(null);

    try {
      const { data, error } = await supabase
        .from("user_recipes")
        .select(`
          recipe_id,
          created_at,
          recipes (
            id,
            title,
            steps,
            ingredients,
            calories,
            recipe_img_url
          )
        `)
        .eq("user_id", me.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const mapped: Recipe[] =
        (data ?? [])
          .map((row: any) => row.recipes)
          .filter((r: any) => !!r);

      setUserRecipes(mapped);
    } catch (e: any) {
      setFavErr(e?.message ?? "Failed to load favorites");
      setUserRecipes([]);
    } finally {
      setFavLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, [me?.id]);

  useEffect(() => {
    if (selectedTab === TabType.FAVORITED) loadFavorites();
  }, [selectedTab]);

  return (
    <NavPage>
      <View className="flex flex-row">
        <View className="flex-1">
          <Pressable onPress={() => setSelectedTab(TabType.FAVORITED)}>
            <Text
              className={`p-2 text-2xl text-center ${
                selectedTab === TabType.FAVORITED ? "bg-[#4D5C41] text-white" : "text-black"
              }`}
              style={{ fontFamily: "PatrickHandSC_400Regular" }}
            >
              Your Recipes
            </Text>
          </Pressable>
        </View>
        <View className="flex-1">
          <Pressable onPress={() => setSelectedTab(TabType.SEARCH)}>
            <Text
              className={`p-2 text-2xl text-center ${
                selectedTab === TabType.SEARCH ? "bg-[#4D5C41] text-white" : "text-black"
              }`}
              style={{ fontFamily: "PatrickHandSC_400Regular" }}
            >
              Search
            </Text>
          </Pressable>
        </View>
      </View>

      <View className="flex flex-col p-4">
        {selectedTab === TabType.SEARCH && (
          <>
            <View className="flex flex-col gap-3">
              <TextInput
                className="w-full bg-white border border-gray-400 rounded-xl px-3 py-2 text-2xl"
                style={{ fontFamily: "PatrickHandSC_400Regular" }}
                placeholder="Search for a recipe..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
                onSubmitEditing={handleSearchSubmit}
                blurOnSubmit
              />
              {loading && (
                <View className="py-1">
                  <ActivityIndicator />
                </View>
              )}
              {err && (
                <Text className="text-red-600" style={{ fontFamily: "PatrickHandSC_400Regular" }}>
                  {err}
                </Text>
              )}
            </View>

            <View className="mt-4">
              {searchRecipes.length === 0 && !loading ? (
                <Text className="text-gray-600" style={{ fontFamily: "PatrickHandSC_400Regular" }}>
                  {searchQuery ? "No recipes found" : "Type to search"}
                </Text>
              ) : (
                searchRecipes.map((r, index) => (
                  <Pressable
                    key={r.id}
                    className="py-2"
                    onPress={() =>
                      router.push({ pathname: "/recipe/[recipe_id]", params: { recipe_id: r.id.toString() } })
                    }
                  >
                    {renderRow(r, index)}
                  </Pressable>
                ))
              )}
            </View>
          </>
        )}

        {selectedTab === TabType.FAVORITED && (
          <View className="mt-2">
            {favLoading && (
              <View className="py-2">
                <ActivityIndicator />
              </View>
            )}
            {favErr && (
              <Text className="text-red-600" style={{ fontFamily: "PatrickHandSC_400Regular" }}>
                {favErr}
              </Text>
            )}
            {!favLoading && !favErr && userRecipes.length === 0 && (
              <Text className="text-gray-700" style={{ fontFamily: "PatrickHandSC_400Regular" }}>
                {me?.id ? "You haven’t saved any recipes yet." : "Log in to see your saved recipes."}
              </Text>
            )}
            {userRecipes.map((r) => (
              <Pressable
                key={r.id}
                className="py-2"
                onPress={() =>
                  router.push({ pathname: "/recipe/[recipe_id]", params: { recipe_id: r.id.toString() } })
                }
              >
                {renderRow(r)}
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </NavPage>
  );
};

export default RecipeBook;