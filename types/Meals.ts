export type Recipe = {
  id: string;
  title: string;
  steps: string[];
  ingredients: string[];
  calories: number;
  recipe_img_url: string;
};

export type Meal = {
  id: string;
  created_at: string;
  user_id: string;
  recipe: Recipe;
  finished: boolean;
};

export type MealGoalGroup = {
  id: string;
  created_at: string;
  meal_goal_id: string;
  position: number;
  name: string;
  meals: Meal[];
};

export type MealGoal = {
  id: string;
  created_at: string;
  user_id: string;
  is_active: boolean;
  meal_goal_groups: MealGoalGroup[];
};