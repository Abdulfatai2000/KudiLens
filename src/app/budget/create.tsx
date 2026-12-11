import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BudgetForm } from "@/components/budgets/BudgetForm";
import { AppHeader } from "@/components/common/AppHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { ScreenContainer } from "@/components/common/ScreenContainer";
import { CategorySelector } from "@/components/expenses/CategorySelector";
import { useBudgets } from "@/hooks/useBudgets";
import { useCategories } from "@/hooks/useCategories";
import { useTheme } from "@/hooks/useTheme";
import type { BudgetFormValues } from "@/types";

export default function CreateBudgetScreen() {
    const router = useRouter();
    const { theme } = useTheme();

    const { categories, loading: categoriesLoading } = useCategories();
    const {
        updateCategoryBudget,
        loading: budgetsLoading,
        error,
    } = useBudgets();

    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
        null,
    );
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const handleSubmit = async (values: BudgetFormValues) => {
        const categoryId = values.categoryId ?? selectedCategoryId;

        if (!categoryId) {
            setSubmitError("Please select a category.");
            return;
        }

        try {
            setSubmitting(true);
            setSubmitError(null);

            await updateCategoryBudget(categoryId, values.limitKobo);

            router.back();
        } catch (submitException) {
            setSubmitError(
                submitException instanceof Error
                    ? submitException.message
                    : "Unable to save this budget. Please try again.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (categoriesLoading || budgetsLoading) {
        return (
            <ScreenContainer>
                <AppHeader
                    title="Create Budget"
                    showBack
                    onBackPress={() => router.back()}
                />
                <LoadingState message="Preparing your categories..." />
            </ScreenContainer>
        );
    }

    if (error) {
        return (
            <ScreenContainer>
                <AppHeader
                    title="Create Budget"
                    showBack
                    onBackPress={() => router.back()}
                />
                <ErrorState
                    title="Unable to load budgets"
                    message={String(error)}
                />
            </ScreenContainer>
        );
    }

    return (
        <ScreenContainer scrollable keyboardAvoiding>
            <AppHeader
                title="Create Budget"
                subtitle="Set a monthly spending target for a category"
                showBack
                onBackPress={() => router.back()}
            />

            {categories.length === 0 ? (
                <EmptyState
                    title="No categories available"
                    message="Create a spending category before setting a budget for it."
                    iconName="pricetags-outline"
                    actionLabel="Go back"
                    onAction={() => router.back()}
                    style={styles.emptyState}
                />
            ) : (
                <>
                    <View style={styles.section}>
                        <Text
                            style={[
                                theme.typography.sectionTitle,
                                { color: theme.colors.text },
                            ]}
                        >
                            Choose a category
                        </Text>

                        <Text
                            style={[
                                theme.typography.caption,
                                styles.helperText,
                                { color: theme.colors.textMuted },
                            ]}
                        >
                            Select the category you want to set a monthly limit
                            for.
                        </Text>

                        <CategorySelector
                            categories={categories}
                            selectedCategoryId={selectedCategoryId}
                            onSelectCategory={(categoryId) => {
                                setSelectedCategoryId(categoryId);
                                setSubmitError(null);
                            }}
                            layout="wrap"
                            style={styles.categorySelector}
                        />
                    </View>

                    {selectedCategoryId ? (
                        <View style={styles.section}>
                            <BudgetForm
                                categoryId={selectedCategoryId}
                                submitLabel="Save Budget"
                                loading={submitting}
                                onSubmit={handleSubmit}
                                onCancel={() => router.back()}
                            />
                        </View>
                    ) : (
                        <Text
                            style={[
                                theme.typography.caption,
                                styles.selectionHint,
                                { color: theme.colors.textMuted },
                            ]}
                        >
                            Select a category to continue.
                        </Text>
                    )}

                    {submitError ? (
                        <Text
                            style={[
                                theme.typography.caption,
                                styles.errorText,
                                { color: theme.colors.danger },
                            ]}
                        >
                            {submitError}
                        </Text>
                    ) : null}
                </>
            )}
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    section: {
        marginTop: 24,
    },
    helperText: {
        marginTop: 6,
    },
    categorySelector: {
        marginTop: 16,
    },
    selectionHint: {
        marginTop: 24,
        textAlign: "center",
    },
    emptyState: {
        marginTop: 32,
    },
    errorText: {
        marginTop: 16,
    },
});