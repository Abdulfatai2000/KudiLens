import { categoryRepository } from '@/repositories/category.repository';
import type { Category, CategoryFormValues } from '@/types';

export const categoryService = {
  async listCategories(): Promise<Category[]> {
    return categoryRepository.getAllCategories();
  },

  async createCategory(values: CategoryFormValues): Promise<Category> {
    const trimmed = values.name.trim();
    if (!trimmed) {
      throw new Error('Category name is required.');
    }
    const existing = await categoryRepository.getAllCategories();
    const duplicate = existing.find(
      (item) => item.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      throw new Error(`Category "${trimmed}" already exists.`);
    }
    return categoryRepository.createCategory({ ...values, name: trimmed });
  },

  async updateCategory(
    id: string,
    patch: Partial<CategoryFormValues>
  ): Promise<Category | null> {
    if (patch.name !== undefined) {
      const trimmed = patch.name.trim();
      if (!trimmed) {
        throw new Error('Category name is required.');
      }
      const existing = await categoryRepository.getAllCategories();
      const duplicate = existing.find(
        (item) => item.id !== id && item.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        throw new Error(`Category "${trimmed}" already exists.`);
      }
      patch = { ...patch, name: trimmed };
    }
    return categoryRepository.updateCategory(id, patch);
  },

  async deleteCategory(id: string, reassignToCategoryId?: string): Promise<void> {
    const target = await categoryRepository.getCategoryById(id);
    if (!target) {
      return;
    }
    if (target.isDefault) {
      throw new Error('Default categories cannot be deleted.');
    }

    const expenseCount = await categoryRepository.countExpensesByCategory(id);
    const billCount = await categoryRepository.countBillsByCategory(id);
    const hasLinkedRecords = expenseCount > 0 || billCount > 0;

    if (hasLinkedRecords) {
      if (!reassignToCategoryId || reassignToCategoryId === id) {
        throw new Error(
          'Reassign existing expenses and bills to another category before deleting.'
        );
      }
      await categoryRepository.reassignAndDeleteCategory(id, reassignToCategoryId);
      return;
    }

    await categoryRepository.deleteCategory(id);
  },
};
