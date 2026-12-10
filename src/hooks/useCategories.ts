import { useCallback, useEffect, useState } from 'react';

import {
  categoryStore,
  createCategoryAction,
  deleteCategoryAction,
  loadCategoriesStore,
  updateCategoryAction,
  type CategoryStoreState,
} from '@/store/category.store';
import type { CategoryFormValues } from '@/types';

export function useCategories() {
  const [state, setState] = useState<CategoryStoreState>(() =>
    categoryStore.getState()
  );

  useEffect(() => {
    return categoryStore.subscribe(() => {
      setState(categoryStore.getState());
    });
  }, []);

  const refresh = useCallback(async () => {
    await loadCategoriesStore();
  }, []);

  const createCategory = useCallback(async (values: CategoryFormValues) => {
    return createCategoryAction(values);
  }, []);

  const updateCategory = useCallback(
    async (id: string, patch: Partial<CategoryFormValues>) => {
      return updateCategoryAction(id, patch);
    },
    []
  );

  const deleteCategory = useCallback(
    async (id: string, reassignToCategoryId?: string) => {
      await deleteCategoryAction(id, reassignToCategoryId);
    },
    []
  );

  return {
    ...state,
    refresh,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
