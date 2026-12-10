import { categoryService } from '@/services/category.service';
import type { Category, CategoryFormValues } from '@/types';
import { ReactiveStore, emitDataChange } from './index';

export interface CategoryStoreState {
  categories: Category[];
  loading: boolean;
  error: string | null;
}

export const categoryStore = new ReactiveStore<CategoryStoreState>({
  categories: [],
  loading: false,
  error: null,
});

export async function loadCategoriesStore(): Promise<void> {
  categoryStore.setState((prev) => ({ ...prev, loading: true, error: null }));
  try {
    const categories = await categoryService.listCategories();
    categoryStore.setState({ categories, loading: false, error: null });
  } catch (err) {
    categoryStore.setState((prev) => ({
      ...prev,
      loading: false,
      error: err instanceof Error ? err.message : 'Failed to load categories.',
    }));
  }
}

export async function createCategoryAction(
  values: CategoryFormValues
): Promise<Category> {
  const created = await categoryService.createCategory(values);
  await loadCategoriesStore();
  emitDataChange();
  return created;
}

export async function updateCategoryAction(
  id: string,
  patch: Partial<CategoryFormValues>
): Promise<Category | null> {
  const updated = await categoryService.updateCategory(id, patch);
  await loadCategoriesStore();
  emitDataChange();
  return updated;
}

export async function deleteCategoryAction(
  id: string,
  reassignToCategoryId?: string
): Promise<void> {
  await categoryService.deleteCategory(id, reassignToCategoryId);
  await loadCategoriesStore();
  emitDataChange();
}
