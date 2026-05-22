import { useState } from "react";
import { motion } from "motion/react";
import { FoodAISuggestions } from "../types";
import { Check, Clock, Heart, Sparkles, BookOpen, ChevronRight, Volume2, Moon, UtensilsCrossed, AlertCircle } from "lucide-react";

interface AIRecommendationsProps {
  suggestions: FoodAISuggestions;
  isFallback: boolean;
  onReset: () => void;
  fatigueLevel: string;
}

export default function AIRecommendations({
  suggestions,
  isFallback,
  onReset,
  fatigueLevel,
}: AIRecommendationsProps) {
  const [activeMealIndex, setActiveMealIndex] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<{ [key: string]: boolean }>({});

  const toggleStep = (mealIndex: number, stepIndex: number) => {
    const key = `${mealIndex}-${stepIndex}`;
    setCompletedSteps((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const activeMeal = suggestions.recommendedMeals[activeMealIndex] || suggestions.recommendedMeals[0];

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
            <p className="text-sm text-stone-600/90 leading-relaxed font-sans">
              We calculated a <strong className="text-amber-700 font-semibold">{suggestions.comfortRating}% Cozy Score</strong> for this plan. {suggestions.nutritionalInsight}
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
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono px-1">
              Recommended Choices
            </h4>

            <div className="space-y-2" id="recipe-tabs-container">
              {suggestions.recommendedMeals.map((meal, idx) => {
                const isActive = activeMealIndex === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveMealIndex(idx);
                      // Reset completed steps when switching so they don't get mixed
                    }}
                    className={`w-full p-4 rounded-xl text-left border transition-all flex items-start gap-3 outline-none ${
                      isActive
                        ? "bg-amber-500/10 border-amber-400 text-amber-950 shadow-sm"
                        : "border-stone-100 bg-stone-50/40 text-stone-600 hover:bg-stone-50 hover:border-stone-300"
                    }`}
                    id={`recipe-tab-${idx}`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-white/80 border border-stone-200 flex items-center justify-center font-bold text-sm text-stone-700 shadow-sm shrink-0">
                      {idx + 1}
                    </span>
                    <div className="space-y-1">
                      <strong className="block text-sm font-semibold tracking-tight">{meal.title}</strong>
                      <p className="text-xs line-clamp-2 text-stone-500 leading-normal">{meal.description}</p>
                    </div>
                  </button>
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
        </div>

        {/* Right column: Deep-dive recipe guide step-by-step */}
        <div className="lg:col-span-7" id="col-recipe-detail">
          {activeMeal && (
            <motion.div
              key={activeMealIndex}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-stone-50 border border-stone-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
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

              {/* What you need */}
              <div className="space-y-3" id="ingredients-section">
                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">
                  Items to grab
                </h4>
                <div className="flex flex-wrap gap-2" id="ingredients-checklist">
                  {activeMeal.ingredientsNeeded.map((ingredient, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-white border border-stone-200/60 text-stone-700 text-xs font-medium font-sans flex items-center gap-1.5 shadow-sm"
                      id={`ingredient-tag-${idx}`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                      {ingredient}
                    </span>
                  ))}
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
                      <button
                        key={idx}
                        onClick={() => toggleStep(activeMealIndex, idx)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 font-sans group ${
                          isDone
                            ? "bg-stone-100/50 border-stone-200 text-stone-400"
                            : "bg-white border-stone-200/70 text-stone-700 hover:border-amber-300"
                        }`}
                        id={`step-row-${idx}`}
                      >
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
                      </button>
                    );
                  })}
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
    </div>
  );
}
