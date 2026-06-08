"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import type {
  BaselineFootprint,
  CompletedActionsByDate,
  EcoAction,
  EmissionCategory,
  FootprintSnapshot
} from "@/types/footprint";

const STORAGE_KEY = "carbon-footprint-mvp:v1";

const emptyBaseline: BaselineFootprint = {
  transport: 0,
  diet: 0,
  energy: 0
};

const defaultActions: EcoAction[] = [
  {
    id: "public-transit",
    label: "Took public transit",
    category: "transport",
    reductionKg: 2.5
  },
  {
    id: "walk-bike-short-trip",
    label: "Walked or biked for a short trip",
    category: "transport",
    reductionKg: 1.4
  },
  {
    id: "plant-based-meal",
    label: "Ate a plant-based meal",
    category: "diet",
    reductionKg: 1.8
  },
  {
    id: "reduced-food-waste",
    label: "Avoided food waste",
    category: "diet",
    reductionKg: 0.7
  },
  {
    id: "line-dried-clothes",
    label: "Line-dried clothes",
    category: "energy",
    reductionKg: 0.9
  },
  {
    id: "lowered-thermostat",
    label: "Adjusted thermostat efficiently",
    category: "energy",
    reductionKg: 1.2
  },
  {
    id: "cold-wash",
    label: "Washed clothes with cold water",
    category: "energy",
    reductionKg: 0.6
  }
];

function mergeActions(storedActions: EcoAction[] | undefined) {
  if (!storedActions?.length) {
    return defaultActions;
  }

  const storedActionById = new Map(
    storedActions.map((action) => [action.id, action])
  );

  return defaultActions.map((action) => storedActionById.get(action.id) ?? action);
}

type FootprintState = {
  baseline: BaselineFootprint;
  actions: EcoAction[];
  completedActionsByDate: CompletedActionsByDate;
  weeklyReductionGoalKg: number;
};

type FootprintContextValue = FootprintState &
  FootprintSnapshot & {
    isHydrated: boolean;
    todayKey: string;
    setBaseline: (baseline: BaselineFootprint) => void;
    updateBaselineCategory: (
      category: EmissionCategory,
      valueKg: number
    ) => void;
    setWeeklyReductionGoal: (valueKg: number) => void;
    toggleAction: (actionId: string, dateKey?: string) => void;
    isActionCompleted: (actionId: string, dateKey?: string) => boolean;
    resetToday: () => void;
    resetAllData: () => void;
  };

const defaultState: FootprintState = {
  baseline: emptyBaseline,
  actions: defaultActions,
  completedActionsByDate: {},
  weeklyReductionGoalKg: 10
};

const FootprintContext = createContext<FootprintContextValue | undefined>(
  undefined
);

function toDateKey(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function recentDateKeys(days: number) {
  return Array.from({ length: days }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - index);
    return toDateKey(date);
  });
}

function clampKg(value: number) {
  return Number.isFinite(value) ? Math.max(0, Number(value.toFixed(2))) : 0;
}

function getTotalKg(baseline: BaselineFootprint) {
  return clampKg(baseline.transport + baseline.diet + baseline.energy);
}

function getCompletedReduction(
  dateKeys: string[],
  completedActionsByDate: CompletedActionsByDate,
  actions: EcoAction[]
) {
  const actionById = new Map(actions.map((action) => [action.id, action]));

  return clampKg(
    dateKeys.reduce((total, dateKey) => {
      const completedIds = completedActionsByDate[dateKey] ?? [];

      return (
        total +
        completedIds.reduce((dateTotal, actionId) => {
          return dateTotal + (actionById.get(actionId)?.reductionKg ?? 0);
        }, 0)
      );
    }, 0)
  );
}

function getHighestCategory(baseline: BaselineFootprint) {
  const entries = Object.entries(baseline) as [EmissionCategory, number][];
  const highest = entries.reduce<[EmissionCategory, number] | null>(
    (currentHighest, entry) => {
      if (!currentHighest || entry[1] > currentHighest[1]) {
        return entry;
      }

      return currentHighest;
    },
    null
  );

  return highest && highest[1] > 0 ? highest[0] : null;
}

function normalizeStoredState(value: unknown): FootprintState {
  if (!value || typeof value !== "object") {
    return defaultState;
  }

  const stored = value as Partial<FootprintState>;

  return {
    baseline: {
      transport: clampKg(stored.baseline?.transport ?? 0),
      diet: clampKg(stored.baseline?.diet ?? 0),
      energy: clampKg(stored.baseline?.energy ?? 0)
    },
    actions: mergeActions(stored.actions),
    completedActionsByDate: stored.completedActionsByDate ?? {},
    weeklyReductionGoalKg: clampKg(stored.weeklyReductionGoalKg ?? 10)
  };
}

export function FootprintProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FootprintState>(defaultState);
  const [isHydrated, setIsHydrated] = useState(false);
  const todayKey = toDateKey();

  useEffect(() => {
    const rawState = window.localStorage.getItem(STORAGE_KEY);

    if (rawState) {
      try {
        setState(normalizeStoredState(JSON.parse(rawState)));
      } catch {
        setState(defaultState);
      }
    }

    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [isHydrated, state]);

  const setBaseline = useCallback((baseline: BaselineFootprint) => {
    setState((current) => ({
      ...current,
      baseline: {
        transport: clampKg(baseline.transport),
        diet: clampKg(baseline.diet),
        energy: clampKg(baseline.energy)
      }
    }));
  }, []);

  const updateBaselineCategory = useCallback(
    (category: EmissionCategory, valueKg: number) => {
      setState((current) => ({
        ...current,
        baseline: {
          ...current.baseline,
          [category]: clampKg(valueKg)
        }
      }));
    },
    []
  );

  const setWeeklyReductionGoal = useCallback((valueKg: number) => {
    setState((current) => ({
      ...current,
      weeklyReductionGoalKg: clampKg(valueKg)
    }));
  }, []);

  const toggleAction = useCallback((actionId: string, dateKey = toDateKey()) => {
    setState((current) => {
      const completedForDate = current.completedActionsByDate[dateKey] ?? [];
      const isCompleted = completedForDate.includes(actionId);
      const nextCompletedForDate = isCompleted
        ? completedForDate.filter((id) => id !== actionId)
        : [...completedForDate, actionId];

      return {
        ...current,
        completedActionsByDate: {
          ...current.completedActionsByDate,
          [dateKey]: nextCompletedForDate
        }
      };
    });
  }, []);

  const isActionCompleted = useCallback(
    (actionId: string, dateKey = todayKey) => {
      return state.completedActionsByDate[dateKey]?.includes(actionId) ?? false;
    },
    [state.completedActionsByDate, todayKey]
  );

  const resetToday = useCallback(() => {
    setState((current) => {
      const { [todayKey]: _today, ...remainingDates } =
        current.completedActionsByDate;

      return {
        ...current,
        completedActionsByDate: remainingDates
      };
    });
  }, [todayKey]);

  const resetAllData = useCallback(() => {
    setState(defaultState);
  }, []);

  const snapshot = useMemo<FootprintSnapshot>(() => {
    const baselineTotalKg = getTotalKg(state.baseline);
    const todayReductionKg = getCompletedReduction(
      [todayKey],
      state.completedActionsByDate,
      state.actions
    );
    const weeklyReductionKg = getCompletedReduction(
      recentDateKeys(7),
      state.completedActionsByDate,
      state.actions
    );
    const currentWeeklyScoreKg = clampKg(baselineTotalKg - weeklyReductionKg);
    const currentDailyScoreKg = clampKg(baselineTotalKg / 7 - todayReductionKg);
    const weeklyGoalProgress =
      state.weeklyReductionGoalKg > 0
        ? Math.min(
            100,
            Math.round((weeklyReductionKg / state.weeklyReductionGoalKg) * 100)
          )
        : 0;

    return {
      baselineTotalKg,
      currentWeeklyScoreKg,
      currentDailyScoreKg,
      todayReductionKg,
      weeklyReductionKg,
      weeklyGoalProgress,
      highestCategory: getHighestCategory(state.baseline)
    };
  }, [state, todayKey]);

  const value = useMemo<FootprintContextValue>(
    () => ({
      ...state,
      ...snapshot,
      isHydrated,
      todayKey,
      setBaseline,
      updateBaselineCategory,
      setWeeklyReductionGoal,
      toggleAction,
      isActionCompleted,
      resetToday,
      resetAllData
    }),
    [
      state,
      snapshot,
      isHydrated,
      todayKey,
      setBaseline,
      updateBaselineCategory,
      setWeeklyReductionGoal,
      toggleAction,
      isActionCompleted,
      resetToday,
      resetAllData
    ]
  );

  return (
    <FootprintContext.Provider value={value}>
      {children}
    </FootprintContext.Provider>
  );
}

export function useFootprint() {
  const context = useContext(FootprintContext);

  if (!context) {
    throw new Error("useFootprint must be used within a FootprintProvider.");
  }

  return context;
}
