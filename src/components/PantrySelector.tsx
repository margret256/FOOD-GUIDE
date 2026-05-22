import { useState } from "react";
import { PANTRY_ITEMS, PANTRY_ITEM_GROUP } from "../types";
import { Check, Plus, RefreshCw, Sparkles, HelpCircle } from "lucide-react";

interface PantrySelectorProps {
  selectedIngredients: string[];
  onChange: (items: string[]) => void;
  onClear: () => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export default function PantrySelector({
  selectedIngredients,
  onChange,
  onClear,
  onSubmit,
  isLoading,
}: PantrySelectorProps) {
  const [activeGroup, setActiveGroup] = useState<string>("all");

  const handleToggle = (item: string) => {
    if (selectedIngredients.includes(item)) {
      onChange(selectedIngredients.filter((i) => i !== item));
    } else {
      onChange([...selectedIngredients, item]);
    }
  };

  const handleSelectAllGroup = (groupItems: string[]) => {
    // If all are selected, deselect them. Otherwise, select all.
    const allSelectedInGroup = groupItems.every((item) => selectedIngredients.includes(item));
    if (allSelectedInGroup) {
      onChange(selectedIngredients.filter((item) => !groupItems.includes(item)));
    } else {
      const newSelections = new Set([...selectedIngredients, ...groupItems]);
      onChange(Array.from(newSelections));
    }
  };

  const filteredGroups = activeGroup === "all" 
    ? PANTRY_ITEMS 
    : PANTRY_ITEMS.filter(group => group.category === activeGroup);

  return (
    <div className="bg-white border border-stone-100 rounded-2xl p-5 sm:p-6 shadow-sm font-sans" id="pantry-selector-panel">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 pb-4 border-b border-stone-100 gap-3" id="pantry-header">
        <div>
          <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
            <span className="text-xl">🧺</span> What staples do you have?
          </h3>
          <p className="text-xs text-stone-500">
            Select what's in your house to let AI design recipes, or click "Find Comfort Food" for instant ideas.
          </p>
        </div>
        {selectedIngredients.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-stone-400 hover:text-stone-600 underline font-semibold transition-colors text-left"
            id="pantry-clear-btn"
          >
            Clear choices ({selectedIngredients.length})
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-3 mb-4 scrollbar-hidden border-b border-stone-50" id="pantry-category-tabs">
        <button
          onClick={() => setActiveGroup("all")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
            activeGroup === "all"
              ? "bg-stone-800 text-white"
              : "bg-stone-50 text-stone-600 hover:bg-stone-100"
          }`}
          id="pantry-tab-all"
        >
          All Items
        </button>
        {PANTRY_ITEMS.map((g) => (
          <button
            key={g.category}
            onClick={() => setActiveGroup(g.category)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeGroup === g.category
                ? "bg-amber-600 text-white"
                : "bg-stone-50 text-stone-600 hover:bg-stone-100"
            }`}
            id={`pantry-tab-${g.category.replace(/\s+/g, "-")}`}
          >
            {g.category}
          </button>
        ))}
      </div>

      {/* Ingredients Grid */}
      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1" id="pantry-groups-list">
        {filteredGroups.map((group) => {
          const groupItemsSelected = group.items.filter((i) => selectedIngredients.includes(i));
          const allSelected = group.items.length === groupItemsSelected.length;

          return (
            <div key={group.category} className="space-y-2" id={`pantry-group-section-${group.category.replace(/\s+/g, "-")}`}>
              <div className="flex justify-between items-center px-1">
                <span className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">
                  {group.category}
                </span>
                <button
                  onClick={() => handleSelectAllGroup(group.items)}
                  className="text-[10px] text-amber-600 hover:text-amber-700 transition-colors font-semibold"
                  id={`pantry-gselect-${group.category.replace(/\s+/g, "-")}`}
                >
                  {allSelected ? "Deselect group" : "Select group"}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {group.items.map((item) => {
                  const isSelected = selectedIngredients.includes(item);
                  return (
                    <button
                      key={item}
                      onClick={() => handleToggle(item)}
                      className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all group/item select-none text-xs ${
                        isSelected
                          ? "bg-amber-500/10 border-amber-400 text-amber-900 font-semibold"
                          : "border-stone-200/70 bg-stone-50/50 text-stone-600 hover:border-stone-300 hover:bg-stone-50"
                      }`}
                      id={`pantry-item-btn-${item.replace(/\s+/g, "-")}`}
                    >
                      <span className="truncate">{item}</span>
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                          isSelected
                            ? "bg-amber-500 text-white"
                            : "bg-stone-200/60 group-hover/item:bg-stone-300 text-transparent"
                        }`}
                      >
                        {isSelected ? <Check className="w-2.5 h-2.5" /> : <Plus className="w-2.5 h-2.5 text-stone-600" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="mt-6 pt-5 border-t border-stone-100 flex flex-col sm:flex-row gap-3 items-center justify-between" id="pantry-footer">
        <div className="flex items-center gap-2 text-stone-400 text-xs">
          <HelpCircle className="w-4 h-4 text-stone-400/80" />
          <span>Don't have much? We'll provide standard pantry options automatically!</span>
        </div>
        <button
          onClick={onSubmit}
          disabled={isLoading}
          className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold font-sans text-stone-900 transition-all flex items-center justify-center gap-2 shadow-sm ${
            isLoading
              ? "bg-stone-100 text-stone-400 cursor-not-allowed"
              : selectedIngredients.length > 0
              ? "bg-amber-400 hover:bg-amber-500 hover:translate-y-[-1px] select-all cursor-pointer"
              : "bg-amber-300 hover:bg-amber-400 text-stone-800 hover:translate-y-[-1px] cursor-pointer"
          }`}
          id="pantry-submit-btn"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-stone-400" /> Doing the thinking...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-stone-900" />
              {selectedIngredients.length > 0
                ? `Whip up Meals with choices (${selectedIngredients.length})`
                : "Find Custom Food Ideas"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
