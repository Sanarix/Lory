import type { components } from '@/shared/api/schema'

type Schemas = components['schemas']

export type User = Schemas['PublicUserDto']
export type Product = Schemas['ProductDto']
export type ProductSearchResponse = Schemas['PaginatedProductsDto']
export type AuthResponse = Schemas['AuthResponseDto']
export type SourceError = Schemas['SourceErrorDto']

export type Gender = 'male' | 'female' | 'other'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
export type GoalType = 'lose' | 'maintain' | 'gain'
export type Role = 'user' | 'admin'
export type ModerationStatus = 'pending' | 'approved' | 'rejected'

export type Dish = Schemas['DishDto']
export type CreateDishPayload = Schemas['CreateDishDto']
export type UpdateDishPayload = Schemas['UpdateDishDto']
export type PaginatedDishes = Schemas['PaginatedDishesDto']
export type CreateDishDto = Schemas['CreateDishDto']
export type UpdateDishDto = Schemas['UpdateDishDto']

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'
export type MealEntry = Schemas['MealEntryDto']
export type PaginatedMeals = Schemas['PaginatedMealsEntriesDto']
export type DailySummary = Schemas['DailySummaryDto']
export type RangeSummary = Schemas['RangeSummaryDto']

export type WeightEntry = Schemas['WeightEntryDto']
export type PaginatedWeights = Schemas['PaginatedWeightEntriesDto']
export type ProgressStats = Schemas['ProgressStatsDto']

export interface UpdateUserPayload {
  name?: string
  gender?: Gender
  age?: number
  heightCm?: number
  weightKg?: number
  activityLevel?: ActivityLevel
  goalType?: GoalType
  targetWeightKg?: number
  dailyCalorieGoal?: number
  onboardingCompleted?: boolean
}

export interface OnboardingPayload extends UpdateUserPayload {
  gender: Gender
  age: number
  heightCm: number
  weightKg: number
  activityLevel: ActivityLevel
  goalType: GoalType
  dailyCalorieGoal: number
}

export interface CreateProductPayload {
  name: string
  brand?: string
  category?: string
  caloriesPer100g: number
  proteinPer100g: number
  fatPer100g: number
  carbsPer100g: number
}

export interface CreateMealEntryPayload {
  date: string
  mealType: MealType
  dishId?: string
  productId?: string
  grams: number
}

export interface UpdateMealEntryPayload {
  date?: string
  mealType?: MealType
  grams?: number
}

export interface CreateWeightPayload {
  date: string
  weightKg: number
  note?: string
}

export interface UpdateWeightPayload {
  date?: string
  weightKg?: number
  note?: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  token: string
  newPassword: string
}