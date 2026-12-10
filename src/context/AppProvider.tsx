import React, { createContext, useCallback, useMemo, useState } from 'react';
import type { Category, ExpenseFormValues, ExpenseWithCategory, UserProfile } from '@/types';
import { DEFAULT_CATEGORIES } from '@/constants/categories';
type AppContextValue = { profile: UserProfile | null; expenses: ExpenseWithCategory[]; categories: Category[]; completeProfile: (name: string, limit: number) => void; addExpense: (values: ExpenseFormValues) => void; setCategories: React.Dispatch<React.SetStateAction<Category[]>> };
export const AppContext = createContext<AppContextValue | null>(null);
export function AppProvider({ children }: { children: React.ReactNode }) {
 const [profile, setProfile] = useState<UserProfile | null>(null);
 const [expenses, setExpenses] = useState<ExpenseWithCategory[]>([]);
 const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
 const completeProfile = useCallback((firstName: string, dailyLimitKobo: number) => setProfile({ id: 'local', firstName: firstName.trim(), dailyLimitKobo, theme: 'light', reminderEnabled: false, reminderTime: '20:00', biometricEnabled: false, createdAt: new Date().toISOString() }), []);
 const addExpense = useCallback((values: ExpenseFormValues) => { const now = new Date().toISOString(); const category = categories.find((item) => item.id === values.categoryId); setExpenses((old) => [{ id: 'expense-' + Date.now(), ...values, createdAt: now, updatedAt: now, category }, ...old]); }, [categories]);
 const value = useMemo(() => ({ profile, expenses, categories, completeProfile, addExpense, setCategories }), [profile, expenses, categories, completeProfile, addExpense]);
 return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}