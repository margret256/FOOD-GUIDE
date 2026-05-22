import { useState } from "react";
import { motion } from "motion/react";
import { FatigueLevel, PreferenceStyle } from "../types";
import { Coffee, Flame, Heart, Sparkles, ChevronRight, Check } from "lucide-react";

interface FatigueQuizProps {
  onComplete: (selections: {
    fatigueLevel: FatigueLevel;
    preference: PreferenceStyle;
    dietary: string;
  }) => void;
}

export default function FatigueQuiz({ onComplete }: FatigueQuizProps) {
  const [step, setStep] = useState<number>(1);
  const [fatigueLevel, setFatigueLevel] = useState<FatigueLevel | null>(null);
  const [preference, setPreference] = useState<PreferenceStyle | null>(null);
  const [dietary, setDietary] = useState<string>("none");

  const handleLevelSelect = (level: FatigueLevel) => {
    setFatigueLevel(level);
    setStep(2);
  };

  const handlePreferenceSelect = (pref: PreferenceStyle) => {
    setPreference(pref);
    setStep(3);
  };

  const handleFinish = (selectedDiet: string) => {
    setDietary(selectedDiet);
    if (fatigueLevel && preference) {
      onComplete({
        fatigueLevel,
        preference,
        dietary: selectedDiet,
      });
    }
  };

  const stepsVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
  };

  return (
    <div className="w-full max-w-xl mx-auto" id="fatigue-quiz-container">
      {/* Progress guide bar */}
      <div className="flex justify-between items-center mb-8 px-4" id="quiz-progress-bar">
        <div className="flex space-x-2 w-full max-w-[12rem] mx-auto">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 flex-grow rounded-full transition-all duration-300 ${
                s <= step ? "bg-amber-500 w-full" : "bg-slate-200"
              }`}
              id={`progress-dot-${s}`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <motion.div
          key="step1"
          variants={stepsVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-stone-50 border border-stone-200/80 rounded-2xl p-6 sm:p-8 shadow-sm text-center"
          id="quiz-step-1"
        >
          <div className="mx-auto w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mb-4">
            <Coffee className="text-amber-600 w-6 h-6" />
          </div>
          <h2 className="text-2xl font-semibold text-stone-800 tracking-tight mb-2">
            Just how exhausted are you?
          </h2>
          <p className="text-sm text-stone-500 mb-6 font-sans">
            We will customize the preparation complexity so you don't overstretch yourself.
          </p>

          <div className="space-y-3 text-left">
            <button
              onClick={() => handleLevelSelect("barely-awake")}
              className="w-full p-4 rounded-xl border border-stone-200 hover:border-amber-400 bg-white hover:bg-amber-50/25 transition-all text-left flex items-start space-x-3 group outline-none"
              id="quiz-btn-barely-awake"
            >
              <span className="text-2xl mt-0.5">🥱</span>
              <div>
                <strong className="block text-stone-700 group-hover:text-amber-800 transition-colors font-sans">
                  Barely Awake
                </strong>
                <span className="text-xs text-stone-500 font-sans">
                  Zombie state. Needs under 3 minutes, minimal steps, preferably microwave or no cook at all.
                </span>
              </div>
            </button>

            <button
              onClick={() => handleLevelSelect("dragging")}
              className="w-full p-4 rounded-xl border border-stone-200 hover:border-amber-400 bg-white hover:bg-amber-50/25 transition-all text-left flex items-start space-x-3 group outline-none"
              id="quiz-btn-dragging"
            >
              <span className="text-2xl mt-0.5">😴</span>
              <div>
                <strong className="block text-stone-700 group-hover:text-amber-800 transition-colors font-sans">
                  Dragging my feet
                </strong>
                <span className="text-xs text-stone-500 font-sans">
                  Exhausted but capable of basic microwave tasks or heating a single pot (under 7 minutes).
                </span>
              </div>
            </button>

            <button
              onClick={() => handleLevelSelect("low-battery")}
              className="w-full p-4 rounded-xl border border-stone-200 hover:border-amber-400 bg-white hover:bg-amber-50/25 transition-all text-left flex items-start space-x-3 group outline-none"
              id="quiz-btn-low-battery"
            >
              <span className="text-2xl mt-0.5">🔋</span>
              <div>
                <strong className="block text-stone-700 group-hover:text-amber-800 transition-colors font-sans">
                  Low Battery
                </strong>
                <span className="text-xs text-stone-500 font-sans">
                  Slow-motion mode. Can do simple skillet assemblies or basic stove prep (under 12 minutes).
                </span>
              </div>
            </button>
          </div>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div
          key="step2"
          variants={stepsVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-stone-50 border border-stone-200/80 rounded-2xl p-6 sm:p-8 shadow-sm text-center"
          id="quiz-step-2"
        >
          <div className="mx-auto w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center mb-4">
            <Flame className="text-rose-600 w-5 h-5" />
          </div>
          <h2 className="text-2xl font-semibold text-stone-800 tracking-tight mb-2">
            What is your body craven?
          </h2>
          <p className="text-sm text-stone-500 mb-6 font-sans">
            Tired bodies suggest specific needs. Let's make sure it tastes right.
          </p>

          <div className="space-y-3 text-left">
            <button
              onClick={() => handlePreferenceSelect("comfort")}
              className="w-full p-4 rounded-xl border border-stone-200 hover:border-amber-400 bg-white hover:bg-amber-50/25 transition-all text-left flex items-start space-x-3 group outline-none"
              id="quiz-pref-comfort"
            >
              <span className="text-2xl mt-0.5">🥣</span>
              <div>
                <strong className="block text-stone-700 group-hover:text-amber-800 transition-colors font-sans">
                  Warm & Comforting
                </strong>
                <span className="text-xs text-stone-500 font-sans">
                  Soupy broth, gooey melted cheese, or warm cozy bowls that feel like a blanket.
                </span>
              </div>
            </button>

            <button
              onClick={() => handlePreferenceSelect("revitalizing")}
              className="w-full p-4 rounded-xl border border-stone-200 hover:border-amber-400 bg-white hover:bg-amber-50/25 transition-all text-left flex items-start space-x-3 group outline-none"
              id="quiz-pref-fresh"
            >
              <span className="text-2xl mt-0.5">🥗</span>
              <div>
                <strong className="block text-stone-700 group-hover:text-amber-800 transition-colors font-sans">
                  Fresh & Revitalizing
                </strong>
                <span className="text-xs text-stone-500 font-sans">
                  Crisp, light, hydrating fruit, Greek yogurts, salad wraps—unburdensome cooling fuels.
                </span>
              </div>
            </button>

            <button
              onClick={() => handlePreferenceSelect("sweet-salty")}
              className="w-full p-4 rounded-xl border border-stone-200 hover:border-amber-400 bg-white hover:bg-amber-50/25 transition-all text-left flex items-start space-x-3 group outline-none"
              id="quiz-pref-snack"
            >
              <span className="text-2xl mt-0.5">🍿</span>
              <div>
                <strong className="block text-stone-700 group-hover:text-amber-800 transition-colors font-sans">
                  Quick Sweet or Salty Treat
                </strong>
                <span className="text-xs text-stone-500 font-sans">
                  Crunchy textures, a quick dip, peanut butter, or mild natural sweeteners.
                </span>
              </div>
            </button>

            <button
              onClick={() => handlePreferenceSelect("any")}
              className="w-full p-4 rounded-xl border border-stone-200 hover:border-amber-400 bg-white hover:bg-amber-50/25 transition-all text-left flex items-start space-x-3 group outline-none"
              id="quiz-pref-any"
            >
              <span className="text-2xl mt-0.5">🍽️</span>
              <div>
                <strong className="block text-stone-700 group-hover:text-amber-800 transition-colors font-sans">
                  I don't know, surprise me!
                </strong>
                <span className="text-xs text-stone-500 font-sans">
                  Take the decision away. Just show me whatever is easiest and quickest.
                </span>
              </div>
            </button>
          </div>

          <button
            onClick={() => setStep(1)}
            className="mt-4 text-xs text-stone-400 hover:text-stone-600 transition-all underline font-sans"
            id="quiz-btn-prev-1"
          >
            Go back to fatigue gauge
          </button>
        </motion.div>
      )}

      {step === 3 && (
        <motion.div
          key="step3"
          variants={stepsVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-stone-50 border border-stone-200/80 rounded-2xl p-6 sm:p-8 shadow-sm text-center"
          id="quiz-step-3"
        >
          <div className="mx-auto w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
            <Heart className="text-emerald-600 w-5 h-5" />
          </div>
          <h2 className="text-2xl font-semibold text-stone-800 tracking-tight mb-2">
            Any dietary safeguards?
          </h2>
          <p className="text-sm text-stone-500 mb-6 font-sans">
            We will make sure all selected meals respect your dietary boundaries perfectly.
          </p>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { id: "none", name: "No restrictions", icon: "✨" },
              { id: "vegetarian", name: "Vegetarian", icon: "🌱" },
              { id: "vegan", name: "Vegan", icon: "🌿" },
              { id: "gluten-free", name: "Gluten-Free", icon: "🌾" },
              { id: "dairy-free", name: "Dairy-Free", icon: "🥛" },
              { id: "low-carb", name: "Low-Carb", icon: "🥑" },
            ].map((diet) => (
              <button
                key={diet.id}
                onClick={() => handleFinish(diet.id)}
                className={`p-4 rounded-xl border transition-all text-center flex flex-col items-center justify-center hover:border-amber-400 bg-white hover:bg-amber-50/25 cursor-pointer outline-none relative overflow-hidden`}
                id={`diet-btn-${diet.id}`}
              >
                <span className="text-xl mb-1">{diet.icon}</span>
                <span className="text-xs font-semibold text-stone-700 font-sans">{diet.name}</span>
              </button>
            ))}
          </div>

          <div className="flex justify-between items-center" id="quiz-back-bottom">
            <button
              onClick={() => setStep(2)}
              className="text-xs text-stone-400 hover:text-stone-600 transition-all underline font-sans"
              id="quiz-btn-prev-2"
            >
              Go back to taste craving
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
