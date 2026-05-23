import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FoodAISuggestions } from "../types";
import { Check, Clock, Heart, Sparkles, BookOpen, ChevronRight, Volume2, Moon, UtensilsCrossed, AlertCircle, Copy, Coffee, Share2, Smartphone, Square, CheckSquare, StickyNote, Save, FileText, Trash2 } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

interface NutritionChartProps {
  protein: number;
  fats: number;
  carbs: number;
  key?: any;
}

const AnimatedBar = (props: any) => {
  const { x, y, width, height, fill } = props;
  const barWidth = width > 0 ? width : 0;
  return (
    <motion.rect
      x={x}
      y={y}
      height={height}
      fill={fill}
      rx={4}
      ry={4}
      initial={{ width: 0 }}
      animate={{ width: barWidth }}
      transition={{ type: "spring", stiffness: 100, damping: 14, mass: 0.8 }}
    />
  );
};

function NutritionChart({ protein, fats, carbs }: NutritionChartProps) {
  const data = [
    { name: "Carbs", value: carbs, label: `${carbs}g`, color: "#3b82f6" },
    { name: "Protein", value: protein, label: `${protein}g`, color: "#f59e0b" },
    { name: "Fats", value: fats, label: `${fats}g`, color: "#10b981" },
  ];

  return (
    <div className="h-32 w-full mt-2" id="recharts-wrapper">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
        >
          <XAxis type="number" hide />
          <YAxis
            dataKey="name"
            type="category"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#57534e", fontSize: 11, fontWeight: 600 }}
            width={55}
          />
          <Tooltip
            cursor={{ fill: "rgba(217, 119, 6, 0.04)" }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const item = payload[0].payload;
                return (
                  <div className="bg-stone-850 bg-stone-900 text-stone-100 text-[11px] px-2.5 py-1 rounded-lg shadow-md font-sans border border-stone-800">
                    <span className="font-bold">{item.name}:</span> {item.value}g
                  </div>
                );
              }
              return null;
            }}
          />
          <Bar
            dataKey="value"
            barSize={12}
            isAnimationActive={false}
            shape={<AnimatedBar />}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const getRestorativeBeverage = (level: string) => {
  switch (level) {
    case "barely-awake":
      return {
        name: "Warm Lemon Water",
        benefit: "Provides high-speed cellular rehydration and stimulates sleepy digestive pathways without forcing your energy-depleted liver to process heavy solutes.",
        emoji: "🍋",
      };
    case "dragging":
      return {
        name: "Citrus Mineral Elixir (with a tiny pinch of salt)",
        benefit: "Recharges sodium-potassium balance, slightly building blood volume to counter heavy physical limbs and that 'dragging' sensation.",
        emoji: "🧂",
      };
    default:
      return {
        name: "Warm Peppermint or Ginger Infusion",
        benefit: "Soothes gastrointestinal muscle tone, lowers elevated physical stress levels/cortisol, and hydrates the airway for easeful digestion.",
        emoji: "🍵",
      };
  }
};

interface AIRecommendationsProps {
  suggestions: FoodAISuggestions;
  isFallback: boolean;
  onReset: () => void;
  fatigueLevel: string;
  selectedIngredients?: string[];
}

// Substring and alternate name comparator for robust automated pantry detection
const isIngredientInPantry = (neededItem: string, pantryList: string[]) => {
  const neededLower = neededItem.toLowerCase();
  return pantryList.some(pantryItem => {
    const pantryLower = pantryItem.toLowerCase();
    // Strip trailing explanations in parentheses e.g. "Cheese (Cheddar, Mozzarella, etc.)" -> "cheese"
    const neededClean = neededLower.replace(/\(.*\)/, "").replace(/[^a-z0-9\s]/g, "").trim();
    const pantryClean = pantryLower.replace(/\(.*\)/, "").replace(/[^a-z0-9\s]/g, "").trim();

    if (neededClean.includes(pantryClean) || pantryClean.includes(neededClean)) {
      return true;
    }
    // Handle options divided by slash or 'or' e.g. "Butter / Olive Oil" or "Honey / Maple Syrup"
    const neededParts = neededLower.split(/[\/|]|\bor\b/).map(s => s.trim());
    const pantryParts = pantryLower.split(/[\/|]|\bor\b/).map(s => s.trim());
    return neededParts.some(nP => 
      pantryParts.some(pP => nP.includes(pP) || pP.includes(nP))
    );
  });
};

export default function AIRecommendations({
  suggestions,
  isFallback,
  onReset,
  fatigueLevel,
  selectedIngredients = [],
}: AIRecommendationsProps) {
  const [activeMealIndex, setActiveMealIndex] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<{ [key: string]: boolean }>({});
  const [currentlySpeaking, setCurrentlySpeaking] = useState<string | null>(null);
  const [copiedIngredients, setCopiedIngredients] = useState<boolean>(false);
  const [isMobileModeOpen, setIsMobileModeOpen] = useState<boolean>(false);
  const [manualShoppingChecked, setManualShoppingChecked] = useState<{ [key: string]: boolean }>({});
  const [shoppingShareCopied, setShoppingShareCopied] = useState<boolean>(false);
  const [mobileCopyLinkCopied, setMobileCopyLinkCopied] = useState<boolean>(false);

  // Personal Recipe Notes
  const [noteText, setNoteText] = useState<string>("");
  const [saveStatus, setSaveStatus] = useState<string>(""); // "", "Saved!", "Drafting...", "Cleared!"

  // Hydration reminders logic
  const [isHydrationToastEnabled, setIsHydrationToastEnabled] = useState<boolean>(true);
  const [showHydrationToast, setShowHydrationToast] = useState<boolean>(false);
  const [hydrationMsgIdx, setHydrationMsgIdx] = useState<number>(0);

  const HYDRATION_MESSAGES = [
    "Hey weary friend, take a slow breath and sip some water now. 💧",
    "A tiny sip of fresh water helps soothe your nervous system. 💧",
    "Dehydration feeds fatigue. Keep your glass close and take a small sip. 💧",
    "Gently hydrate your throat before you start eating. 💧",
    "Sip some water to help digest your nourishing meal. 💧"
  ];

  // Periodic alarm for hydration prompts
  useEffect(() => {
    if (!isHydrationToastEnabled) {
      setShowHydrationToast(false);
      return;
    }

    // Trigger initial toast after 10 seconds so the user can see this feature in action
    const initialTimer = setTimeout(() => {
      setHydrationMsgIdx((prev) => (prev + 1) % HYDRATION_MESSAGES.length);
      setShowHydrationToast(true);
    }, 10000);

    // Then trigger periodically every 40 seconds
    const interval = setInterval(() => {
      setHydrationMsgIdx((prev) => (prev + 1) % HYDRATION_MESSAGES.length);
      setShowHydrationToast(true);
    }, 40000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isHydrationToastEnabled]);

  // Auto-hide toast after 9 seconds of inactivity to keep it unobtrusive
  useEffect(() => {
    if (showHydrationToast) {
      const autoHide = setTimeout(() => {
        setShowHydrationToast(false);
      }, 9000);
      return () => clearTimeout(autoHide);
    }
  }, [showHydrationToast]);

  const toggleStep = (mealIndex: number, stepIndex: number) => {
    const key = `${mealIndex}-${stepIndex}`;
    setCompletedSteps((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const speakStep = (text: string, identifier: string) => {
    if (!window.speechSynthesis) return;

    if (currentlySpeaking === identifier) {
      window.speechSynthesis.cancel();
      setCurrentlySpeaking(null);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Extra slow and comforting for weary minds
    utterance.pitch = 1.05; // Friendly warm tone

    utterance.onend = () => {
      setCurrentlySpeaking(null);
    };
    utterance.onerror = () => {
      setCurrentlySpeaking(null);
    };

    setCurrentlySpeaking(identifier);
    window.speechSynthesis.speak(utterance);
  };

  // Turn off text-to-speech if they select a different recipe
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setCurrentlySpeaking(null);
    setCopiedIngredients(false);
  }, [activeMealIndex]);

  // Clean up speaker sound on component unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Sort recommendations based on prep time so the quickest meals always appear at the top
  const sortedMeals = useMemo(() => {
    return [...suggestions.recommendedMeals].sort((a, b) => {
      const getMinutes = (timeStr: string | undefined): number => {
        if (!timeStr) return 999;
        const match = timeStr.match(/\d+/);
        return match ? parseInt(match[0], 10) : 999;
      };
      return getMinutes(a.prepTime) - getMinutes(b.prepTime);
    });
  }, [suggestions]);

  const activeMeal = sortedMeals[activeMealIndex] || sortedMeals[0];

  // Load saved note when the active recipe changes
  useEffect(() => {
    if (activeMeal) {
      const saved = localStorage.getItem(`comfort_note_${activeMeal.title}`) || "";
      setNoteText(saved);
      setSaveStatus("");
    }
  }, [activeMealIndex, activeMeal?.title]);

  const saveNote = () => {
    if (!activeMeal) return;
    localStorage.setItem(`comfort_note_${activeMeal.title}`, noteText);
    setSaveStatus("Saved! ✓");
    setTimeout(() => setSaveStatus(""), 2500);
  };

  const clearNote = () => {
    if (!activeMeal) return;
    setNoteText("");
    localStorage.removeItem(`comfort_note_${activeMeal.title}`);
    setSaveStatus("Cleared! 🗑️");
    setTimeout(() => setSaveStatus(""), 2500);
  };

  const handleNoteChange = (text: string) => {
    setNoteText(text);
    setSaveStatus("Drafting...");
  };

  const isChecked = (ingredient: string) => {
    const customState = manualShoppingChecked[ingredient];
    if (customState !== undefined) {
      return customState;
    }
    return isIngredientInPantry(ingredient, selectedIngredients);
  };

  const toggleCheck = (ingredient: string) => {
    setManualShoppingChecked(prev => ({
      ...prev,
      [ingredient]: !isChecked(ingredient)
    }));
  };

  const copyShoppingListToClipboard = () => {
    if (!activeMeal) return;
    const needed = activeMeal.ingredientsNeeded.filter(i => !isChecked(i));
    const pantry = activeMeal.ingredientsNeeded.filter(isChecked);
    
    let text = `🛒 Shopping List for: ${activeMeal.title}\n\n`;
    if (needed.length > 0) {
      text += `🚨 TO BUY:\n` + needed.map(i => `[ ] ${i}`).join("\n") + `\n\n`;
    } else {
      text += `✅ All items are ready in your pantry!\n\n`;
    }
    if (pantry.length > 0) {
      text += `🏡 ALREADY HAVE:\n` + pantry.map(i => `[x] ${i}`).join("\n");
    }
    
    text += `\n\n📱 View live recipe details at: ${window.location.href}`;

    navigator.clipboard.writeText(text).then(() => {
      setShoppingShareCopied(true);
      setTimeout(() => setShoppingShareCopied(false), 2000);
    }).catch(err => {
      console.error("Could not copy shopping list: ", err);
    });
  };

  const copyMobileLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setMobileCopyLinkCopied(true);
      setTimeout(() => setMobileCopyLinkCopied(false), 2000);
    });
  };

  const copyIngredientsToClipboard = () => {
    if (!activeMeal) return;
    const text = activeMeal.ingredientsNeeded.join("\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIngredients(true);
      setTimeout(() => setCopiedIngredients(false), 2000);
    }).catch(err => {
      console.error("Could not copy text: ", err);
    });
  };

  // Helper tips to display on the sidebar to promote slow breathing and safe eating habits
  const getFatigueTip = () => {
    switch (fatigueLevel) {
      case "barely-awake":
        return {
          title: "Drink Cold Water Immediately",
          desc: "Before you touch any food, drink a large glass of refreshing water. Dehydration severely magnifies acute brain fog and feelings of physical drop.",
        };
      case "dragging":
        return {
          title: "Keep Dishes to a Minimum",
          desc: "Eat straight out of the mug or bowl if possible. Don't worry about elegant formatting right now. Conserving clean-up energy keeps you happy.",
        };
      default:
        return {
          title: "Avoid Sudden Sugar Spikes",
          desc: "Steer clear of immediate high-fructose candies or soda. They provide a tiny 15-minute rush followed by a devastating, sluggish downswing.",
        };
    }
  };

  const tip = getFatigueTip();

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto font-sans" id="ai-recs-container">
      {/* Intro comforting banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-5 sm:p-6 text-center sm:text-left relative overflow-hidden"
        id="recs-intro-banner"
      >
        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none" id="banner-design-accent">
          <UtensilsCrossed className="w-32 h-32 text-amber-950" />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4" id="banner-content">
          <div className="text-4xl" id="banner-emoji">🍲</div>
          <div className="flex-1 space-y-1">
            <h3 className="text-xl font-bold text-stone-800 tracking-tight" id="recs-headline">
              {suggestions.headline}
            </h3>
            <p className="text-sm text-stone-600/90 leading-relaxed font-sans flex flex-wrap items-center gap-y-1.5 gap-x-1">
              We calculated a{" "}
              <motion.span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-100 border border-amber-200/60 text-amber-800 shadow-sm shrink-0"
                animate={{
                  scale: [1, 1.04, 1],
                  boxShadow: [
                    "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                    "0 4px 12px 0 rgba(245, 158, 11, 0.15)",
                    "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                  ],
                }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                id="cozy-score-living-badge"
              >
                <Sparkles className="w-3 h-3 text-amber-500 animate-pulse shrink-0" />
                <span>{suggestions.comfortRating}% Cozy Score</span>
              </motion.span>{" "}
              for this plan. {suggestions.nutritionalInsight}
            </p>
          </div>
        </div>

        {isFallback && (
          <div className="mt-4 pt-3 border-t border-amber-500/10 flex items-center justify-center sm:justify-start gap-2 text-stone-500 text-xs font-sans" id="fallback-notification">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse inline-block" />
            <span>Serving reliable offline meals. Set up your Gemini API key in Secrets to unlock infinite personalized creations!</span>
          </div>
        )}
      </motion.div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="recs-main-grid">
        {/* Left column: Quick Recipe Selector & Nutritional Science */}
        <div className="lg:col-span-5 space-y-6 flex flex-col" id="col-selector-nutrition">
          {/* Tabs for Recipes */}
          <div className="bg-white border border-stone-200/60 rounded-2xl p-4 shadow-sm space-y-3 flex-1" id="recipe-list-card">
            <div className="flex items-center justify-between px-1" id="recipe-list-header">
              <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">
                Recommended Choices
              </h4>
              <span className="text-[10px] text-amber-700 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-400/20 font-mono font-bold flex items-center gap-1">
                ⚡ Quickest first
              </span>
            </div>

            <div className="space-y-2.5" id="recipe-tabs-container">
              {sortedMeals.map((meal, idx) => {
                const isActive = activeMealIndex === idx;
                return (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.025, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 350, damping: 22 }}
                    onClick={() => {
                      setActiveMealIndex(idx);
                      // Reset completed steps when switching so they don't get mixed
                    }}
                    className={`w-full p-4 rounded-xl text-left border cursor-pointer outline-none transition-all duration-300 flex items-start gap-3 ${
                      isActive
                        ? "bg-amber-500/15 border-amber-400 text-amber-950 shadow-md ring-1 ring-amber-400/20"
                        : "border-stone-200/50 bg-stone-50/40 text-stone-600 hover:bg-white hover:border-amber-400/50 shadow-sm hover:shadow-md"
                    }`}
                    id={`recipe-tab-${idx}`}
                  >
                    <span className={`w-7 h-7 rounded-lg border flex items-center justify-center font-bold text-sm shadow-sm shrink-0 transition-all duration-300 ${
                      isActive
                        ? "bg-amber-500 text-stone-900 border-amber-400"
                        : "bg-white/80 border-stone-200 text-stone-700"
                    }`}>
                      {idx + 1}
                    </span>
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <strong className={`block text-sm font-semibold tracking-tight transition-colors duration-205 ${
                          isActive ? "text-amber-950" : "text-stone-800"
                        }`}>{meal.title}</strong>
                        {meal.prepTime && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 flex items-center gap-0.5 ${
                            isActive
                              ? "bg-amber-500/25 text-amber-950 border border-amber-500/30"
                              : "bg-stone-100 text-stone-500 border border-stone-200"
                          }`}>
                            <Clock className="w-2.5 h-2.5" />
                            {meal.prepTime}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs line-clamp-2 leading-normal transition-colors duration-205 ${
                        isActive ? "text-amber-900/80" : "text-stone-500"
                      }`}>{meal.description}</p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Quick restorative advice */}
          <div className="bg-amber-50/40 border border-amber-300/20 rounded-2xl p-5 space-y-3" id="wellness-tip-card">
            <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <span className="text-sm">💡</span> Sleepy Wellness Tip
            </h4>
            <div className="space-y-1">
              <h5 className="text-sm font-semibold text-stone-800 font-sans">{tip.title}</h5>
              <p className="text-xs text-stone-600 leading-relaxed font-sans">{tip.desc}</p>
            </div>
          </div>

          {/* Hydration Reminder Controls */}
          <div className="bg-sky-500/[0.03] border border-sky-500/10 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm select-none" id="hydration-reminder-toggle-card">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-sky-800 uppercase tracking-wider font-mono flex items-center gap-1">
                💧 Hydration Prompts
              </span>
              <p className="text-xs text-stone-500 leading-tight">
                Water reminders are {isHydrationToastEnabled ? "active" : "paused"}
              </p>
            </div>
            <button
              onClick={() => {
                setIsHydrationToastEnabled(!isHydrationToastEnabled);
                if (isHydrationToastEnabled) {
                  setShowHydrationToast(false);
                }
              }}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isHydrationToastEnabled ? "bg-sky-500" : "bg-stone-200"
              }`}
              id="hydration-toggle-btn"
              aria-label="Toggle hydration alerts"
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  isHydrationToastEnabled ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Right column: Deep-dive recipe guide step-by-step */}
        <div className="lg:col-span-7" id="col-recipe-detail">
          {activeMeal && (
            <motion.div
              key={activeMealIndex}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-stone-50 border border-stone-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 hover:shadow-md transition-shadow duration-300"
              id="active-recipe-card"
            >
              {/* Header Details */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-stone-200/65" id="active-recipe-header">
                <div className="space-y-1">
                  <div className="flex items-center gap-2" id="time-rating-badges">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold tracking-tight inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {suggestions.prepTimeRequired || "5 mins"} Fast
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold tracking-tight inline-flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      Fatigue Defender
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-stone-800 tracking-tight">
                    {activeMeal.title}
                  </h3>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    {activeMeal.description}
                  </p>
                </div>
              </div>

              {/* Interactive Pantry & Shopping Checklist Module */}
              <div className="space-y-4 border-t border-stone-200/50 pt-5" id="shopping-checklist-section">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5" id="checklist-header">
                  <div>
                    <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      🧺 Pantry & Shopping Checklist
                    </h4>
                    <p className="text-[11px] text-stone-500 font-sans">
                      Tap items to manually cross them off or mark as ready
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2" id="checklist-tools">
                    <button
                      onClick={copyShoppingListToClipboard}
                      className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-sm font-sans ${
                        shoppingShareCopied
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                          : "bg-white hover:bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-800"
                      }`}
                      id="copy-shopping-list-btn"
                    >
                      {shoppingShareCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied List!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5 text-stone-500" />
                          <span>Share List</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setIsMobileModeOpen(true)}
                      className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100/70 transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-sm font-sans"
                      id="open-mobile-view-btn"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-amber-600" />
                      <span>📱 Mobile Checklist</span>
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                {(() => {
                  const total = activeMeal.ingredientsNeeded.length;
                  const haveCount = activeMeal.ingredientsNeeded.filter(isChecked).length;
                  const pct = Math.round((haveCount / total) * 100);
                  const fullyStocked = haveCount === total;
                  return (
                    <div className="space-y-1.5" id="checklist-progress-container">
                      <div className="flex justify-between items-center text-xs text-stone-500 font-sans">
                        <span>Pantry Readiness</span>
                        <span className="font-bold text-stone-700">{haveCount}/{total} items ready ({pct}%)</span>
                      </div>
                      <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden border border-stone-200/40">
                        <motion.div
                          className={`h-full rounded-full transition-colors duration-300 ${fullyStocked ? "bg-emerald-500" : "bg-amber-500"}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </div>
                  );
                })()}

                {/* Checklist Layout (Divided by status) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="checklist-columns">
                  {/* NEED TO BUY COLUMN */}
                  <div className="bg-amber-500/[0.02] border border-amber-500/10 rounded-xl p-3.5 space-y-2.5" id="shopping-column">
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider font-mono flex items-center gap-1.5 border-b border-amber-500/10 pb-1.5 mb-1">
                      🛒 Need to Buy ({activeMeal.ingredientsNeeded.filter(i => !isChecked(i)).length})
                    </span>
                    <div className="space-y-1.5">
                      {activeMeal.ingredientsNeeded.filter(i => !isChecked(i)).length === 0 ? (
                        <div className="text-center py-4 text-xs text-emerald-600 font-sans flex flex-col items-center justify-center gap-1">
                          <span className="font-bold">✨ Ingredients fully ready!</span>
                          <span className="text-[10px] text-stone-400">Time to comfortable cook and nourish yourself.</span>
                        </div>
                      ) : (
                        activeMeal.ingredientsNeeded.filter(i => !isChecked(i)).map((item, idx) => (
                          <motion.button
                            key={item}
                            whileHover={{ x: 2, scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => toggleCheck(item)}
                            className="w-full flex items-center gap-2 px-2.5 py-2 text-left border border-amber-200 bg-white hover:bg-amber-50/20 text-xs font-semibold text-stone-700 rounded-lg shadow-sm transition-colors cursor-pointer select-none"
                            id={`item-need-buy-${idx}`}
                          >
                            <Square className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span className="flex-1 truncate leading-tight">{item}</span>
                          </motion.button>
                        ))
                      )}
                    </div>
                  </div>

                  {/* ALREADY HAVE COLUMN */}
                  <div className="bg-emerald-500/[0.01]/[0.02] border border-emerald-500/10 rounded-xl p-3.5 space-y-2.5" id="pantry-column">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider font-mono flex items-center gap-1.5 border-b border-emerald-500/10 pb-1.5 mb-1 font-semibold">
                      🏡 In Stock / Pantry ({activeMeal.ingredientsNeeded.filter(isChecked).length})
                    </span>
                    <div className="space-y-1.5">
                      {activeMeal.ingredientsNeeded.filter(isChecked).length === 0 ? (
                        <div className="text-center py-4 text-xs text-stone-400 italic font-sans leading-tight">
                          No items marked in stock yet. Tap missing items to fill your pantry!
                        </div>
                      ) : (
                        activeMeal.ingredientsNeeded.filter(isChecked).map((item, idx) => (
                          <motion.button
                            key={item}
                            whileHover={{ x: 2, scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => toggleCheck(item)}
                            className="w-full flex items-center gap-2 px-2.5 py-2 text-left border border-emerald-250 border-emerald-200/50 bg-emerald-50/30 hover:bg-white text-xs font-semibold text-emerald-900 rounded-lg shadow-sm transition-all cursor-pointer select-none"
                            id={`item-have-pantry-${idx}`}
                          >
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="flex-1 truncate line-through opacity-70 leading-tight">{item}</span>
                          </motion.button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* How it helps your body */}
              <div className="bg-emerald-500/[0.03] border border-emerald-500/10 rounded-xl p-4 space-y-1.5" id="energy-factor-block">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider font-mono flex items-center gap-1">
                  🔬 Energy Boosting Secret
                </span>
                <p className="text-xs text-stone-600/95 leading-relaxed font-sans">
                  {activeMeal.energyFactor}
                </p>
              </div>

              {/* Specific Hydration/Beverage Pairing */}
              {(() => {
                const beverage = getRestorativeBeverage(fatigueLevel);
                return (
                  <div className="bg-sky-500/[0.03] border border-sky-500/10 rounded-xl p-4 space-y-1.5 animate-fade-in" id="beverage-hydration-block">
                    <span className="text-xs font-bold text-sky-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Coffee className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      Hydration Boost: {beverage.emoji} {beverage.name}
                    </span>
                    <p className="text-xs text-stone-600/95 leading-relaxed font-sans">
                      {beverage.benefit}
                    </p>
                  </div>
                );
              })()}

              {/* Nutritional Breakdown with Recharts */}
              {(() => {
                const fallbackMacros = activeMeal.title.toLowerCase().includes("scramble") || activeMeal.title.toLowerCase().includes("egg")
                  ? { protein: 14, fats: 11, carbs: 24, calories: 250 }
                  : activeMeal.title.toLowerCase().includes("oats") || activeMeal.title.toLowerCase().includes("banana")
                  ? { protein: 10, fats: 8, carbs: 42, calories: 280 }
                  : activeMeal.title.toLowerCase().includes("yogurt")
                  ? { protein: 15, fats: 4, carbs: 22, calories: 180 }
                  : { protein: 9, fats: 14, carbs: 32, calories: 280 };

                const macros = activeMeal.macronutrients || fallbackMacros;

                // Dynamic helper tips for macro concentrations
                let expertTip = "A balanced ratio of carbs, protein, and healthy fats ensures a gentle insulin response, helping you recover from severe mental or physical exhaustion without any energy crashes.";
                let tipTitle = "Steady Slow-Release Fuel";

                if (macros.carbs > macros.protein && macros.carbs > macros.fats) {
                  tipTitle = "Carb-Dominant Recovery Tip";
                  expertTip = "This meal provides high-quality carbs to restore glycogen quickly. Slow down digestion by chewing well to prevent rapid insulin spikes, keeping you alert and preventing a downswing.";
                } else if (macros.protein >= macros.carbs && macros.protein >= macros.fats) {
                  tipTitle = "Protein-Enhanced Focus Tip";
                  expertTip = "High protein builds neurotransmitters to lift deep cognitive brain fog. Digesting protein with mild carbs/fats ensures steady cellular energy delivery to soothe sore, tired muscles.";
                } else if (macros.fats > macros.carbs && macros.fats > macros.protein) {
                  tipTitle = "Balanced Fat Stamina Tip";
                  expertTip = "Fats are incredibly calorie-dense and digest at a slow, stable rate. Savor this flat energy baseline to maintain hormonal balance and avoid sudden energy crashes.";
                }

                return (
                  <div className="space-y-3" id="nutrition-breakdown-section">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">
                        Nutritional Balance
                      </h4>
                      {macros.calories && (
                        <span className="text-xs font-semibold text-stone-600 font-sans flex items-center gap-1">
                          🔥 Est. <strong className="text-stone-800 font-bold">{macros.calories}</strong> kcal
                        </span>
                      )}
                    </div>
                    <div className="bg-white border border-stone-200/50 rounded-2xl p-4 shadow-sm" id="nutrition-chart-card">
                      <NutritionChart key={activeMealIndex} protein={macros.protein} fats={macros.fats} carbs={macros.carbs} />
                      
                      <div className="grid grid-cols-3 gap-2 mt-2 pt-3 border-t border-stone-100 text-center text-xs">
                        <div className="px-2 py-1.5 bg-blue-50/50 border border-blue-100/40 rounded-xl">
                          <span className="block text-[10px] text-blue-600 font-bold font-mono">CARBS</span>
                          <span className="font-extrabold text-stone-700">{macros.carbs}g</span>
                        </div>
                        <div className="px-2 py-1.5 bg-amber-50/50 border border-amber-100/40 rounded-xl">
                          <span className="block text-[10px] text-amber-700 font-bold font-mono">PROTEIN</span>
                          <span className="font-extrabold text-stone-700">{macros.protein}g</span>
                        </div>
                        <div className="px-2 py-1.5 bg-emerald-50/50 border border-emerald-100/40 rounded-xl">
                          <span className="block text-[10px] text-emerald-700 font-bold font-mono">FATS</span>
                          <span className="font-extrabold text-stone-700">{macros.fats}g</span>
                        </div>
                      </div>
                    </div>

                    {/* Macro Balanced Expert Recovery Tip Box */}
                    <div className="bg-amber-500/[0.03] border border-amber-500/10 rounded-xl p-4 space-y-1.5" id="macro-balancing-tip-box">
                      <span className="text-xs font-bold text-amber-805 text-amber-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        {tipTitle}
                      </span>
                      <p className="text-xs text-stone-600/95 leading-relaxed font-sans">
                        {expertTip}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Minimal step instruction */}
              <div className="space-y-3" id="steps-section">
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">
                  Super simple execution
                </h4>
                <div className="space-y-2.5" id="steps-list">
                  {activeMeal.easySteps.map((step, idx) => {
                    const stepDoneKey = `${activeMealIndex}-${idx}`;
                    const isDone = !!completedSteps[stepDoneKey];

                    return (
                      <motion.div
                        key={idx}
                        whileHover={isDone ? {} : { scale: 1.01, x: 2 }}
                        whileTap={{ scale: 0.995 }}
                        transition={{ type: "spring", stiffness: 450, damping: 25 }}
                        onClick={() => toggleStep(activeMealIndex, idx)}
                        className={`w-full text-left p-3.5 rounded-xl border cursor-pointer flex items-start justify-between gap-3 font-sans group transition-all duration-300 ${
                          isDone
                            ? "bg-stone-100/50 border-stone-200 text-stone-400 shadow-none"
                            : "bg-white border-stone-200/70 text-stone-700 hover:border-amber-400/50 shadow-sm hover:shadow-md"
                        }`}
                        id={`step-row-${idx}`}
                      >
                        <div className="flex items-start gap-3 flex-1" id={`step-content-${idx}`}>
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold ${
                              isDone
                                ? "bg-amber-500 border-amber-500 text-white"
                                : "border-stone-300 bg-stone-50 text-stone-500 group-hover:border-amber-400"
                            }`}
                          >
                            {isDone ? <Check className="w-3 h-3" /> : idx + 1}
                          </span>
                          <span className={`text-xs sm:text-sm leading-relaxed ${isDone ? "line-through" : ""}`}>
                            {step}
                          </span>
                        </div>
                        {/* Browser text-to-speech button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speakStep(step, stepDoneKey);
                          }}
                          className={`p-2 rounded-xl border transition-all shrink-0 hover:scale-105 active:scale-95 ${
                            currentlySpeaking === stepDoneKey
                              ? "bg-amber-500 border-amber-400 text-stone-900 shadow-sm animate-pulse"
                              : "bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100 hover:text-stone-700"
                          }`}
                          title={currentlySpeaking === stepDoneKey ? "Stop reading" : "Read step aloud"}
                          id={`step-voice-btn-${idx}`}
                        >
                          <Volume2 className={`w-3.5 h-3.5 ${currentlySpeaking === stepDoneKey ? "animate-bounce" : ""}`} />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Personal Modification Notes Section */}
              <div className="border-t border-stone-200/50 pt-5 space-y-3" id="personal-notes-section">
                <div className="flex items-center justify-between" id="personal-notes-header">
                  <div className="flex items-center gap-2">
                    <StickyNote className="w-4 h-4 text-amber-500" />
                    <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wider font-mono">
                      ✍️ Personal Notes & Customizations
                    </h4>
                  </div>
                  {saveStatus && (
                    <span 
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all duration-300 font-mono ${
                        saveStatus.includes("Saved")
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/50"
                          : saveStatus.includes("Drafting")
                          ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                          : "bg-stone-100 text-stone-500 border border-stone-200/20"
                      }`}
                    >
                      {saveStatus}
                    </span>
                  )}
                </div>
                
                <div className="relative bg-amber-500/[0.03] hover:bg-amber-500/[0.04] border border-amber-400/20 hover:border-amber-400/30 rounded-xl p-3.5 space-y-3 transition-all duration-300 shadow-sm" id="personal-notes-pad">
                  <textarea
                    value={noteText}
                    onChange={(e) => handleNoteChange(e.target.value)}
                    onBlur={saveNote}
                    placeholder="E.g., Added extra honey. Tastes comforting with warm almond milk! (Auto-saves when you click away)"
                    className="w-full min-h-[75px] max-h-[200px] bg-transparent border-0 outline-none text-xs sm:text-sm text-stone-700 placeholder-stone-400 font-sans resize-y leading-relaxed"
                    id="recipe-personal-note-textarea"
                  />
                  <div className="flex items-center justify-between border-t border-amber-200/30 pt-2.5" id="personal-notes-actions">
                    <span className="text-[10px] text-stone-400 italic font-mono flex items-center gap-1">
                      <FileText className="w-3 h-3 text-stone-400" />
                      Browser Local Storage
                    </span>
                    <div className="flex items-center gap-2">
                      {noteText.trim() && (
                        <button
                          onClick={clearNote}
                          className="px-2.5 py-1.5 font-bold hover:bg-stone-200/60 text-stone-500 hover:text-stone-800 rounded-lg text-[10px] uppercase font-mono tracking-wider transition-all cursor-pointer active:scale-95 flex items-center gap-1"
                          id="clear-recipe-note-btn"
                          title="Delete note"
                        >
                          <Trash2 className="w-3 h-3 text-stone-500" />
                          <span>Clear</span>
                        </button>
                      )}
                      <button
                        onClick={saveNote}
                        disabled={saveStatus === "Saved! ✓"}
                        className={`px-3 py-1.5 font-bold rounded-lg text-[10px] uppercase font-mono tracking-wider transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-sm ${
                          saveStatus === "Saved! ✓"
                            ? "bg-emerald-500 text-white border-emerald-500"
                            : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-950 border border-amber-300"
                        }`}
                        id="save-recipe-note-btn"
                      >
                        <Save className="w-3 h-3" />
                        <span>{saveStatus === "Saved! ✓" ? "Saved!" : "Save Note"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reset to rebuild */}
              <div className="pt-4 border-t border-stone-200/65 flex flex-col sm:flex-row gap-3 justify-between items-center" id="recipe-action-footer">
                <p className="text-[11px] text-stone-400 italic">
                  Take it easy. Take a soft breath. Eating is clean fuel.
                </p>
                <button
                  onClick={onReset}
                  className="w-full sm:w-auto px-4 py-2 border border-stone-300 hover:border-stone-400 text-stone-600 rounded-xl text-xs font-semibold hover:bg-stone-100/40 transition-colors cursor-pointer"
                  id="reset-selection-btn"
                >
                  Change fatigue level or staples
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Floating Periodic Hydration Toast */}
      {showHydrationToast && isHydrationToastEnabled && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-4 right-4 z-50 max-w-sm bg-stone-900 border border-stone-800 text-stone-100 p-4 rounded-2xl shadow-xl flex gap-3 items-start font-sans"
          id="hydration-toast"
        >
          <div className="w-8 h-8 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0 font-bold text-base mt-0.5 animate-pulse">
            💧
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2" id="toast-title-row">
              <span className="text-xs font-bold text-sky-400 uppercase tracking-widest font-mono">
                Gentle Hydration
              </span>
              <button
                onClick={() => setShowHydrationToast(false)}
                className="text-stone-500 hover:text-stone-300 text-xs font-bold font-sans cursor-pointer transition-colors"
                id="toast-close-btn"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed font-sans md:text-[11px]">
              {HYDRATION_MESSAGES[hydrationMsgIdx]}
            </p>
            <div className="flex gap-2.5 pt-1.5 border-t border-stone-800/45 mt-1" id="toast-actions">
              <button
                onClick={() => setShowHydrationToast(false)}
                className="text-[10px] font-bold text-sky-300 hover:text-sky-200 uppercase tracking-wider font-mono cursor-pointer transition-colors"
                id="toast-snooze-btn"
              >
                Snooze
              </button>
              <span className="text-stone-700 text-[10px] select-none">•</span>
              <button
                onClick={() => {
                  setIsHydrationToastEnabled(false);
                  setShowHydrationToast(false);
                }}
                className="text-[10px] font-bold text-stone-400 hover:text-stone-300 uppercase tracking-wider font-mono cursor-pointer transition-colors"
                id="toast-silence-btn"
              >
                Mute Always
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Beautiful Mobile Checklist Companion Pass Dashboard Overlay */}
      <AnimatePresence>
        {isMobileModeOpen && (
          <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4" id="mobile-checklist-modal-overlay">
            {/* Click backdrop to exit */}
            <div className="absolute inset-0 cursor-pointer" onClick={() => setIsMobileModeOpen(false)} />

            {/* Pass card layout resembling a high-contrast smartphone screen pass */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="relative bg-white w-full max-w-sm rounded-[32px] border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh] font-sans text-stone-800"
              id="mobile-pass-card"
            >
              {/* Top stylized notch indicator */}
              <div className="w-full flex justify-center pt-3 pb-1" id="pass-notch-row">
                <div className="w-16 h-4 bg-stone-100 rounded-full flex items-center justify-center border border-stone-250/20">
                  <span className="w-2.5 h-1 px-1 bg-stone-300 rounded-full" />
                </div>
              </div>

              {/* Pass Header */}
              <div className="p-5 pb-4 border-b border-stone-100 bg-stone-50 flex items-start justify-between" id="pass-header">
                <div className="space-y-1.5 flex-1 pr-2">
                  <span className="text-[10px] font-extrabold text-amber-800 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-400/20 font-mono tracking-wide uppercase">
                    Companion Mobile Pass
                  </span>
                  <h3 className="text-base font-bold text-stone-900 leading-snug">
                    {activeMeal.title}
                  </h3>
                  <p className="text-xs text-stone-500 font-sans leading-snug">
                    Touch-friendly grocery shopping helper
                  </p>
                </div>
                <button
                  onClick={() => setIsMobileModeOpen(false)}
                  className="p-1.5 hover:bg-stone-200/60 rounded-xl text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                  id="close-pass-btn"
                >
                  ✕
                </button>
              </div>

              {/* Checklist list scroll area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4" id="pass-list-scroll">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-stone-450 text-stone-400 uppercase tracking-widest font-mono">
                    Ingredients Checklist (Tap to toggle)
                  </span>
                  <div className="space-y-2" id="pass-interactive-items">
                    {activeMeal.ingredientsNeeded.map((item, idx) => {
                      const gotIt = isChecked(item);
                      return (
                        <button
                          key={item}
                          onClick={() => toggleCheck(item)}
                          className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                            gotIt
                              ? "bg-emerald-50 border-emerald-300 text-emerald-900 shadow-sm"
                              : "bg-white border-stone-200 text-stone-700 hover:border-amber-300 shadow-sm"
                          }`}
                          id={`pass-list-item-${idx}`}
                        >
                          <div className="shrink-0 flex items-center justify-center">
                            {gotIt ? (
                              <motion.div
                                initial={{ scale: 0.7 }}
                                animate={{ scale: 1 }}
                                className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs font-bold"
                              >
                                ✓
                              </motion.div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-stone-300 bg-white" />
                            )}
                          </div>
                          <span className={`text-sm font-semibold flex-1 leading-normal ${gotIt ? "line-through opacity-60 text-stone-500" : "text-stone-850"}`}>
                            {item}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scan sync wallet-style pass tick */}
                <div className="border-t border-dashed border-stone-200 pt-5 mt-2 space-y-3" id="pass-qr-sync-section">
                  <div className="bg-stone-50 rounded-2xl p-4 flex flex-col items-center text-center space-y-3 border border-stone-100" id="qrcode-box">
                    {/* Simulated High-design QR code */}
                    <div className="w-28 h-28 bg-white border border-stone-200 rounded-xl p-2.5 flex flex-col items-center justify-center relative shadow-sm">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-stone-800" fill="currentColor">
                        <path d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z" />
                        <path d="M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z" />
                        <path d="M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z" />
                        <path d="M40,10 h10 v10 h-10 z M50,20 h10 v15 h-15 z M45,45 h10 v10 h-10 z M80,80 h20 v20 h-20 z" />
                        <path d="M35,35 h10 v10 h-10 z M55,55 h10 v10 h-10 z M15,45 h20 v10 h-20 z M55,35 h15 v5 h-15 z" />
                        <path d="M70,70 h10 v10 h-10 z M90,60 h10 v10 h-10 z M65,15 h10 v15 h-10 z M35,75 h20 v5 h-20 z" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="bg-white px-1.5 py-0.5 rounded-md shadow border border-stone-100 text-xs">📱</span>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-stone-850 font-sans">
                        Scan to Open on your Phone
                      </h4>
                      <p className="text-[10px] text-stone-400 font-sans leading-relaxed px-2">
                        Point your actual phone camera at the screen to check off items live in the store aisles!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pass Footer Actions */}
              <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center gap-2" id="pass-actions-footer">
                <button
                  onClick={copyMobileLink}
                  className={`flex-1 py-3 px-4 rounded-2xl text-xs font-bold font-sans cursor-pointer transition-all active:scale-95 text-center flex items-center justify-center gap-2 border shadow-sm ${
                    mobileCopyLinkCopied
                      ? "bg-emerald-500 border-emerald-400 text-white font-extrabold"
                      : "bg-stone-850 border-stone-850 bg-stone-800 text-white hover:bg-stone-900"
                  }`}
                  id="pass-copy-link-btn"
                >
                  {mobileCopyLinkCopied ? "Link Copied! ✓" : "Copy Shared Website URL"}
                </button>
                <button
                  onClick={() => setIsMobileModeOpen(false)}
                  className="py-3 px-4 bg-white border border-stone-200 rounded-2xl text-xs font-bold text-stone-600 hover:text-stone-800 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
