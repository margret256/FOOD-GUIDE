import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FatigueLevel, PreferenceStyle, FoodAISuggestions, CURATED_MEALS } from "./types";
import FatigueQuiz from "./components/FatigueQuiz";
import PantrySelector from "./components/PantrySelector";
import AIRecommendations from "./components/AIRecommendations";
import {
  Coffee,
  Sparkles,
  RotateCcw,
  MessageSquare,
  Send,
  Heart,
  Moon,
  Sun,
  Cookie,
  Utensils,
  ChevronRight,
  X,
  HelpCircle,
  Clock,
} from "lucide-react";

export default function App() {
  // Navigation & setup wizard state
  const [fatigueLevel, setFatigueLevel] = useState<FatigueLevel | null>(null);
  const [preference, setPreference] = useState<PreferenceStyle | null>(null);
  const [dietary, setDietary] = useState<string>("none");
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<FoodAISuggestions | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [isFallback, setIsFallback] = useState<boolean>(false);

  // Companion Chat state (Nonna)
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "bot"; text: string }[]>([
    {
      role: "bot",
      text: "Hello, honey. I see you're exhausted today. Don't worry about trying to cook anything complicated. Just resting your mind is a big step. Tell me: what do you have nearby, or can I help you find something simple to eat?",
    },
  ]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Time-of-day custom greeting helper
  const [greeting, setGreeting] = useState<string>("Hello, tired soul");
  useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) setGreeting("Good morning, tired soul");
    else if (hours < 17) setGreeting("Good afternoon, weary traveler");
    else setGreeting("Good evening, gentle soul");
  }, []);

  const handleQuizComplete = (selections: {
    fatigueLevel: FatigueLevel;
    preference: PreferenceStyle;
    dietary: string;
  }) => {
    setFatigueLevel(selections.fatigueLevel);
    setPreference(selections.preference);
    setDietary(selections.dietary);
  };

  const handlePantrySubmit = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch("/api/food/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fatigueLevel,
          preference,
          selectedIngredients,
          dietary,
        }),
      });
      const data = await response.json();
      setRecommendations(data);
      setIsFallback(!!data.isFallback);
    } catch (err) {
      console.error("Failed to fetch custom recommendations", err);
      // Fallback local calculations in case server fails
      const fallbackData: FoodAISuggestions = {
        headline: "A warm, lazy bowl of safety for your evening.",
        comfortRating: 95,
        prepTimeRequired: "4 min",
        nutritionalInsight: "When fatigued, warm soft proteins (like eggs/peanut butter) rebuild raw energy pathways easily.",
        recommendedMeals: [
          {
            title: "Quick Warm Microwave Scramble",
            description: "Zero pots to scrub. Protein and quick healthy fats to boost brain focus.",
            ingredientsNeeded: ["Eggs", "Butter", "Bread"],
            easySteps: [
              "Crack eggs into a mug and beat with a fork.",
              "Microwave for 90 seconds (stir at 45s).",
              "Spoon over warm toast.",
            ],
            energyFactor: "B-Vitamins and amino acids quickly clear cognitive exhaustion.",
            prepTime: "4 min",
          },
        ],
      };
      setRecommendations(fallbackData);
      setIsFallback(true);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleChatSend = async (messageToSend?: string) => {
    const text = messageToSend || chatInput;
    if (!text.trim()) return;

    // Add user message immediately
    const updatedMessages = [...chatMessages, { role: "user" as const, text }];
    setChatMessages(updatedMessages);
    if (!messageToSend) setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/food/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          chatHistory: updatedMessages.map((m) => ({
            role: m.role === "user" ? "user" : "model",
            parts: [{ text: m.text }],
          })),
        }),
      });
     const data = await response.json();
       setChatMessages((prev: { role: "user" | "bot"; text: string }[]) => [...prev, { role: "bot", text: data.reply }]);
     } catch (err) {
       console.error("Companion helper fail", err);
       setChatMessages((prev: { role: "user" | "bot"; text: string }[]) => [
         ...prev,
         {
           role: "bot",
           text: "I am always right here, my dear. If you are too tired to decide, just grab a cozy piece of bread with butter or some tea and close your eyes. Your safety is what matters most.",
         },
       ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleReset = () => {
    setFatigueLevel(null);
    setPreference(null);
    setDietary("none");
    setSelectedIngredients([]);
    setRecommendations(null);
    setIsFallback(false);
  };

  // Curated rapid ideas for quick taps to ask Nonna
  const quickQuestions = [
    "I only have eggs and bread. What can I do?",
    "Suggest a cozy hot beverage for relaxation.",
    "I am too tired to chew. Give me liquid focus ideas.",
    "Help, I'm stressed! What cools me down?",
  ];

  return (
    <div className="min-h-screen bg-stone-100/40 text-stone-800 flex flex-col relative" id="app-root-container">
      {/* Dynamic Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40" />

      {/* Main Elegant Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-200/50 sticky top-0 z-40 px-4 sm:px-6 py-4" id="main-header">
        <div className="max-w-6xl mx-auto flex items-center justify-between" id="header-wrapper">
          <button onClick={handleReset} className="flex items-center gap-2.5 outline-none hover:opacity-90 transition-all text-left" id="header-logo-btn">
            <span className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-lg shadow-sm font-sans" id="brand-avatar-box">
              🥣
            </span>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-stone-900 tracking-tight flex items-center gap-1.5 font-sans">
                Nonna's Comfort Food Guide
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              </h1>
              <p className="text-[10px] sm:text-xs text-stone-500 font-sans">
                Energy assistant & gentle kitchen helper
              </p>
            </div>
          </button>

          {/* Right utility elements */}
          <div className="flex items-center gap-3" id="header-actions">
            <button
              onClick={() => setChatOpen(!chatOpen)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all outline-none ${
                chatOpen
                  ? "bg-amber-500 text-stone-900 shadow-sm"
                  : "bg-stone-50 text-stone-600 border border-stone-200/60 hover:bg-stone-100"
              }`}
              id="coach-drawer-toggle"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Ask Nonna</span>
            </button>

            {fatigueLevel && (
              <button
                onClick={handleReset}
                className="p-2 sm:px-3 sm:py-2 text-stone-400 hover:text-stone-700 bg-stone-50 border border-stone-200/50 hover:bg-stone-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all outline-none"
                title="Restart helper"
                id="reset-icon-btn"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Restart</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Primary Stateful Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 relative z-10" id="main-content-area">
        <AnimatePresence mode="wait">
          {!fatigueLevel ? (
            /* PHASE 1: Fatigue and taste diagnostic quiz */
            <motion.div
              key="phase-diagnostics"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
              id="phase-diagnostics-container"
            >
              <div className="text-center max-w-xl mx-auto space-y-3 py-4" id="intro-welcome">
                <span className="px-3 py-1 bg-amber-500/10 text-amber-900 rounded-full text-xs font-semibold font-mono tracking-wider uppercase">
                  Cozy Assistant Ready
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900 tracking-tight leading-none">
                  {greeting}
                </h2>
                <p className="text-sm sm:text-base text-stone-500 leading-relaxed font-sans">
                  We know you are too tired to scroll lists or count macros. Answer 3 quick taps to let us find the perfect comfort meal for your remaining battery power.
                </p>
              </div>

              <FatigueQuiz onComplete={handleQuizComplete} />
            </motion.div>
          ) : !recommendations ? (
            /* PHASE 2: Item tracker list to select whatever they have on shelves */
            <motion.div
              key="phase-pantry"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="space-y-6"
              id="phase-pantry-container"
            >
              <div className="max-w-2xl mx-auto text-center space-y-2 mb-4" id="pantry-intro text">
                <div className="flex justify-center gap-2 text-sm text-stone-400 font-sans" id="quiz-summary-badges">
                  <span className="bg-stone-100 px-3 py-1 rounded-full font-semibold">
                    🔋 Fatigue: <strong className="text-stone-700">{fatigueLevel}</strong>
                  </span>
                  <span className="bg-stone-100 px-3 py-1 rounded-full font-semibold">
                    😋 Craving: <strong className="text-stone-700">{preference}</strong>
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-stone-800 tracking-tight">
                  Let's see what's in your reach
                </h2>
                <p className="text-xs text-stone-500 leading-relaxed max-w-md mx-auto">
                  Pick any items you easily find, or leave it completely empty if you are too tired. Nonna will construct the absolute easiest path under the sun!
                </p>
              </div>

              <div className="max-w-3xl mx-auto" id="pantry-selector-wrapper">
                <PantrySelector
                  selectedIngredients={selectedIngredients}
                  onChange={setSelectedIngredients}
                  onClear={() => setSelectedIngredients([])}
                  onSubmit={handlePantrySubmit}
                  isLoading={isAiLoading}
                />
              </div>

              <div className="text-center" id="pantry-back-row">
                <button
                  onClick={() => setFatigueLevel(null)}
                  className="text-xs text-stone-400 hover:text-stone-600 underline font-semibold transition-transform"
                  id="pantry-back-to-quiz"
                >
                  ← Go back to fatigue diagnosis
                </button>
              </div>
            </motion.div>
          ) : (
            /* PHASE 3: Curated meal ideas loaded */
            <motion.div
              key="phase-recommendations"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              id="phase-recommendations-container"
            >
              <AIRecommendations
                suggestions={recommendations}
                isFallback={isFallback}
                onReset={handleReset}
                fatigueLevel={fatigueLevel}
                selectedIngredients={selectedIngredients}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Nonna's Companion Conversation Drawer Panel */}
      <AnimatePresence>
        {chatOpen && (
          <motion.aside
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-white border-l border-stone-200 shadow-2xl z-50 flex flex-col pt-16 sm:pt-0"
            id="companion-chat-drawer"
          >
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-stone-100 bg-stone-50 flex items-center justify-between" id="chat-header">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-amber-500/10 flex items-center justify-center text-lg">
                  👵
                </span>
                <div>
                  <h3 className="text-sm font-bold text-stone-800 tracking-tight flex items-center gap-1.5 font-sans">
                    Nonna, Cozy Companion
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-stone-500 font-sans">
                    Ask me any cooking questions or look for comfort
                  </p>
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="p-1.5 hover:bg-stone-200/60 rounded-lg text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                id="close-chat-btn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chats Content List */}
             <div className="flex-1 overflow-y-auto p-4 space-y-4" id="chat-messages-scroll-area">
               {chatMessages.map((msg: { role: "user" | "bot"; text: string }, idx: number) => {
                 const isUser = msg.role === "user";
                return (
                  <div
                    key={idx}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    id={`chat-msg-row-${idx}`}
                  >
                    <div
                      className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed font-sans ${
                        isUser
                          ? "bg-amber-500 text-stone-900 rounded-br-none shadow-sm font-semibold"
                          : "bg-stone-100 text-stone-700 rounded-bl-none border border-stone-200/50"
                      }`}
                      id={`chat-msg-bubble-${idx}`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}

              {isChatLoading && (
                <div className="flex justify-start" id="chat-msg-loading">
                  <div className="bg-stone-50 border border-stone-200/50 p-3 rounded-2xl rounded-bl-none flex items-center gap-2 text-xs text-stone-400 font-mono">
                    <span className="flex space-x-1">
                      <span className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </span>
                    <span>Nonna is thinking...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Questions suggestion bank */}
            <div className="p-3 bg-stone-50 border-t border-stone-100 space-y-1.5" id="chat-suggestions-panel">
              <span className="text-[9px] font-bold text-stone-400 uppercase tracking-wider block px-1">
                Tired? Tap inside to ask:
              </span>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hidden" id="chat-suggestions-scroll">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleChatSend(q)}
                    disabled={isChatLoading}
                    className="px-2.5 py-1.5 rounded-xl border border-stone-300 text-[11px] text-stone-600 bg-white hover:bg-amber-100/20 active:bg-amber-100/30 transition-all font-sans whitespace-nowrap outline-none cursor-pointer text-left"
                    id={`chat-q-suggest-${idx}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <div className="p-4 border-t border-stone-200 bg-white" id="chat-form-area">
              <div className="flex items-center gap-2 bg-stone-100 border border-stone-200 rounded-xl p-1.5 pr-2.5" id="chat-input-wrapper">
                <input
                  type="text"
                  placeholder="Tell me what's on your kitchen counter..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !isChatLoading) handleChatSend();
                  }}
                  disabled={isChatLoading}
                  className="flex-1 bg-transparent px-2.5 py-1 text-xs sm:text-sm outline-none text-stone-800 placeholder-stone-400"
                  id="chat-text-input"
                />
                <button
                  onClick={() => handleChatSend()}
                  disabled={isChatLoading || !chatInput.trim()}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    chatInput.trim() && !isChatLoading
                      ? "bg-amber-400 text-stone-900 hover:bg-amber-500"
                      : "text-stone-300 cursor-not-allowed"
                  }`}
                  id="chat-submit-btn"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Decorative footer */}
      <footer className="py-6 border-t border-stone-200/50 bg-white/40 text-center text-xs text-stone-400 relative z-10" id="global-footer">
        <p className="font-sans flex items-center justify-center gap-1">
          Made for weary minds • Eat well, rest deeply <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
        </p>
      </footer>
    </div>
  );
}
