import type { ActivityLevel, Gender, GoalType } from '@/shared/types/domain'

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

/** Миффлин — Сан Жеор */
export function calcBmr(params: {
  gender: Gender
  age: number
  heightCm: number
  weightKg: number
}): number {
  const { gender, age, heightCm, weightKg } = params
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  if (gender === 'male') return base + 5
  if (gender === 'female') return base - 161
  return base - 78 // среднее для 'other'
}

export function calcTdee(bmr: number, activity: ActivityLevel): number {
  return bmr * ACTIVITY_MULTIPLIER[activity]
}

export function calcDailyCalories(tdee: number, goal: GoalType): number {
  if (goal === 'lose') return Math.round(tdee - 500)
  if (goal === 'gain') return Math.round(tdee + 300)
  return Math.round(tdee)
}

export interface NutritionIngredient {
  grams: number
  caloriesPer100g?: number
  proteinPer100g?: number
  fatPer100g?: number
  carbsPer100g?: number
}

export interface DishNutrition {
  totalWeightG: number
  calories: number
  protein: number
  fat: number
  carbs: number
}

/**
 * Считает суммарное КБЖУ блюда по ингредиентам.
 * Ингредиенты без *Per100g (например, удалённые продукты) не учитываются.
 */
export function calcDishNutrition(
  ingredients: NutritionIngredient[],
): DishNutrition {
  let totalWeightG = 0
  let calories = 0
  let protein = 0
  let fat = 0
  let carbs = 0

  for (const ing of ingredients) {
    const k = ing.grams / 100
    totalWeightG += ing.grams
    calories += (ing.caloriesPer100g ?? 0) * k
    protein += (ing.proteinPer100g ?? 0) * k
    fat += (ing.fatPer100g ?? 0) * k
    carbs += (ing.carbsPer100g ?? 0) * k
  }

  return {
    totalWeightG: Math.round(totalWeightG),
    calories: Math.round(calories),
    protein: Math.round(protein * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
  }
}