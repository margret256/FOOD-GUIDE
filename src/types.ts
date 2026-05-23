export type FatigueLevel = "barely-awake" | "dragging" | "low-battery";
export type PreferenceStyle = "comfort" | "revitalizing" | "sweet-salty" | "any";

export interface CuratedMeal {
  id: string;
  name: string;
  fatigueLevel: FatigueLevel;
  prepTime: string;
  difficulty: "Zero Effort" | "Ultra Quick" | "Minimal Prep";
  ingredients: string[];
  whyItHelps: string;
  steps: string[];
  category: PreferenceStyle;
  icon: string; // lucide icon name
}

export interface PANTRY_ITEM_GROUP {
  category: string;
  items: string[];
}

export const PANTRY_ITEMS: PANTRY_ITEM_GROUP[] = [
  {
    category: "Grains & Carbs",
    items: ["Bread", "Instant Noodles / Ramen", "Oats / Oatmeal", "Tortillas", "Crackers", "Rice (Pre-cooked or Instant)", "Pasta"]
  },
  {
    category: "Proteins & Dairy",
    items: ["Eggs", "Cheese (Cheddar, Mozzarella, etc.)", "Milk / Plant Milk", "Greek Yogurt", "Canned Tuna", "Canned Beans / Chickpeas"]
  },
  {
    category: "Spreads & Toppings",
    items: ["Peanut Butter / Almond Butter", "Butter / Olive Oil", "Honey / Maple Syrup", "Salsa / Hot Sauce", "Hummus", "Nuts / Seeds"]
  },
  {
    category: "Produce & Fresh",
    items: ["Bananas", "Apples", "Spinach / Salad Greens", "Tomatoes / Cherry Tomatoes", "Garlic / Onion", "Lemon / Lime"]
  }
];

export const CURATED_MEALS: CuratedMeal[] = [
  {
    id: "mug-eggs",
    name: "3-Minute Microwave Eggs & Toast",
    fatigueLevel: "barely-awake",
    prepTime: "3 min",
    difficulty: "Zero Effort",
    category: "comfort",
    ingredients: ["Eggs", "Bread", "Butter", "Salt", "Black Pepper"],
    whyItHelps: "Egg yolks are rich in B-vitamins, choline, and perfect protein to boost fading neurological focus. Toast provides quick, easy-burning carbs without weighing down your digestion.",
    steps: [
      "Lightly butter a microwave-safe mug or small bowl.",
      "Crack 2 eggs into the mug, add a tiny splash of milk or water, and beat with a fork.",
      "Microwave on high for 45 seconds. Take it out, stir, then microwave for another 30-45 seconds until fluffed and cooked.",
      "Toast your bread in the toaster. Add scramble on top, season with salt and pepper, and enjoy immediately."
    ],
    icon: "Egg"
  },
  {
    id: "pb-banana-oats",
    name: "Warm Peanut Butter & Banana Oats",
    fatigueLevel: "dragging",
    prepTime: "5 min",
    difficulty: "Ultra Quick",
    category: "comfort",
    ingredients: ["Oats / Oatmeal", "Bananas", "Peanut Butter / Almond Butter", "Milk / Plant Milk", "Honey / Maple Syrup"],
    whyItHelps: "Oats are dynamic complex carbohydrates that digest slowly, preventing blood sugar crashes. Bananas provide rapid potassium and magnesium to relax tense, tired muscles, while nut butter anchors your satiety.",
    steps: [
      "Mix 1/2 cup of oats with 1 cup of milk or water in a microwave-safe bowl.",
      "Microwave on high for 2 minutes. Stir well.",
      "Slice half a banana over the top, add a generous spoonful of peanut butter/almond butter, and drizzle with a little honey.",
      "Stir gently so the peanut butter melts into warm, creamy swirls of cozy goodness."
    ],
    icon: "Wheat"
  },
  {
    id: "snack-platter",
    name: "The 'No-Cook' Snacking Mezze",
    fatigueLevel: "barely-awake",
    prepTime: "2 min",
    difficulty: "Zero Effort",
    category: "sweet-salty",
    ingredients: ["Crackers", "Cheese (Cheddar, Mozzarella, etc.)", "Nuts / Seeds", "Apples", "Hummus"],
    whyItHelps: "Perfect when turning on an appliance feels impossible. High in healthy, stamina-restoring monounsaturated fats from nuts, crisp refreshing moisture from apples, and steady proteins from cheese & hummus.",
    steps: [
      "Grab a plate or even a cutting board to save on dishes.",
      "Lay out a handful of crackers, a few cheese slices, and a small pile of almonds, walnuts, or pumpkin seeds.",
      "Slice up an apple (or just eat it whole) and put a big scoop of hummus in the corner.",
      "Graze slowly. The mix of textures and salty/sweet satisfaction stimulates tired senses."
    ],
    icon: "Dribbble"
  },
  {
    id: "egg-spinach-ramen",
    name: "Double-Comfort Spinach & Egg Ramen",
    fatigueLevel: "dragging",
    prepTime: "7 min",
    difficulty: "Ultra Quick",
    category: "comfort",
    ingredients: ["Instant Noodles / Ramen", "Eggs", "Spinach / Salad Greens", "Butter / Olive Oil"],
    whyItHelps: "Hot broth hydrates active mucous membranes and raises internal core body temperature, providing a sensation of profound physical comfort. Spinach provides iron for oxygen carriage, helping push back that sluggish feeling.",
    steps: [
      "Boil water in a small pot and add the ramen noodles & seasoning packet according to packet instructions.",
      "In the last 2 minutes, drop a large handful of clean spinach directly into the broth.",
      "Crack an egg right in the center of the bubbling soup. Do not stir it if you want a beautiful soft-boiled egg poached in the broth, or stir it gently for cozy egg ribbons.",
      "Cover with a lid for 90 seconds, then pour into a deep bowl. It's hot, rich, and nourishing."
    ],
    icon: "Soup"
  },
  {
    id: "crispy-quesadilla",
    name: "Crispy Cheese & Spinach Quesadilla",
    fatigueLevel: "low-battery",
    prepTime: "10 min",
    difficulty: "Minimal Prep",
    category: "comfort",
    ingredients: ["Tortillas", "Cheese (Cheddar, Mozzarella, etc.)", "Spinach / Salad Greens", "Salsa / Hot Sauce"],
    whyItHelps: "Warm melted cheese triggers endorphins, helping to counter low-energy mood drops. Sautéed spinach works into the gooey layers seamlessly, delivering high calcium and iron with almost no effort.",
    steps: [
      "Warm a non-stick pan over medium heat.",
      "Place one tortilla in the dry pan, sprinkle cheese over the entire surface, and place spinach leaves over one half.",
      "When the cheese starts melting, fold the tortilla in half over the spinach.",
      "Press down with a spatula. Toast for 2-3 minutes on each side until the cheese is totally gooey and the outside is light-golden and crispy.",
      "Slide onto a plate, cut into triangles, and dip in salsa for a satisfying, spicy crunch."
    ],
    icon: "FlameKindling"
  },
  {
    id: "revitalizing-yogurt",
    name: "Revitalizing Honey Berry Yogurt Bowl",
    fatigueLevel: "barely-awake",
    prepTime: "2 min",
    difficulty: "Zero Effort",
    category: "revitalizing",
    ingredients: ["Greek Yogurt", "Bananas", "Honey / Maple Syrup", "Nuts / Seeds"],
    whyItHelps: "Greek yogurt provides quick, digestible proteins and cooling active probiotics to soothe an upset, tired stomach. Bananas and honey offer natural metabolic fuels to quickly banish brain fog.",
    steps: [
      "Spoon 1 cup of Greek yogurt into a bowl.",
      "Cut or tear up a banana and place it on top of the yogurt.",
      "Add a sprinkling of nuts or oats for crunch.",
      "Drizzle amber honey over everything to complete a refreshing, active recovery meal."
    ],
    icon: "IceCream"
  }
];

export interface FoodAISuggestions {
  headline: string;
  comfortRating: number; // 1-100
  prepTimeRequired: string;
  nutritionalInsight: string;
  recommendedMeals: {
    title: string;
    description: string;
    ingredientsNeeded: string[];
    easySteps: string[];
    energyFactor: string; // why it's good for fatigue
    prepTime: string;
    macronutrients?: {
      protein: number;
      fats: number;
      carbs: number;
      calories?: number;
    };
  }[];
}
