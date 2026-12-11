import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BudgetForm } from "@/components/budgets/BudgetForm";
import { AppHeader } from "@/components/common/AppHeader";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { ScreenContainer } from "@/components/common/ScreenContainer";
import { useBudgets } from "@/hooks/useBudgets";
import { useCategories } from "@/hooks/useCategories";
import { useTheme } from "@/hooks/useTheme";
import type { BudgetFormValues } from "@/types";

const DAILY_LIMIT_ID = "daily_limit";

export default function BudgetDetailsScreen() {
    const router = useRouter();
    const { budgetId } = useLocalSearchParams<{ budgetId: string }>();
    const { theme } = useTheme();

    const {
        dailyBudget,
        categoryBudgets,
        loading: budgetsLoading,
        error: budgetsError,
        refresh: refreshBudgets,
        updateDailyLimit,
        updateCategoryBudget,
    } = useBudgets();

    const {
        categories,
        loading: categoriesLoading,
        refresh: refreshCategories,
    } = useCategories();

    const [submitting, setSubmitting] = useState(false);
    const [showClearDialog, setShowClearDialog] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const isDailyLimit = budgetId === DAILY_LIMIT_ID;

    const category = categories.find((item) => item.id === budgetId);

    const budget = isDailyLimit
        ? dailyBudget
        : categoryBudgets.find((item) => item.id === budgetId);

    const initialLimitKobo = isDailyLimit
        ? dailyBudget?.limitKobo
        : (budget?.limitKobo ?? category?.monthlyBudgetKobo ?? undefined);

    const screenTitle = isDailyLimit
        ? "Daily Spending Limit"
        : (category?.name ?? budget?.label ?? "Category Budget");

    const refreshData = async () => {
        await Promise.all([refreshBudgets(), refreshCategories()]);
    };

    const handleSubmit = async (values: BudgetFormValues) => {
        try {
            setSubmitting(true);
            setSubmitError(null);

            if (isDailyLimit) {
                await updateDailyLimit(values.limitKobo);
            } else {
                await updateCategoryBudget(budgetId, values.limitKobo);
            }

            router.back();
        } catch (submitException) {
            setSubmitError(
                submitException instanceof Error
                    ? submitException.message
                    : "Unable to update this budget. Please try again.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleClearBudget = async () => {
        try {
            setSubmitting(true);
            setSubmitError(null);

            await updateCategoryBudget(budgetId, null);

            setShowClearDialog(false);
            router.back();
        } catch (submitException) {
            setSubmitError(
                submitException instanceof Error
                    ? submitException.message
                    : "Unable to clear this budget. Please try again.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (budgetsLoading || categoriesLoading) {
        return (
            <ScreenContainer>
                <AppHeader
                    title="Edit Budget"
                    showBack
                    onBackPress={() => router.back()}
                />
                <LoadingState message="Loading budget details..." />
            </ScreenContainer>
        );
    }

    if (budgetsError) {
        return (
            <ScreenContainer>
                <AppHeader
                    title="Edit Budget"
                    showBack
                    onBackPress={() => router.back()}
                />
                <ErrorState
                    title="Unable to load budget"
                    message={String(budgetsError)}
                    onRetry={refreshData}
                />
            </ScreenContainer>
        );
    }

    if (!isDailyLimit && !category && !budget) {
        return (
            <ScreenContainer>
                <AppHeader
                    title="Edit Budget"
                    showBack
                    onBackPress={() => router.back()}
                />
                <ErrorState
                    title="Budget not found"
                    message="This category budget could not be found. It may have been removed."
                    retryLabel="Go back"
                    onRetry={() => router.back()}
                />
            </ScreenContainer>
        );
    }

    return (
        <ScreenContainer scrollable keyboardAvoiding>
            <AppHeader
                title={isDailyLimit ? "Daily Limit" : "Edit Budget"}
                subtitle={screenTitle}
                showBack
                onBackPress={() => router.back()}
            />

            <View style={styles.formSection}>
                <BudgetForm
                    label={
                        isDailyLimit ? "Daily spending limit" : "Monthly budget"
                    }
                    initialLimitKobo={initialLimitKobo}
                    categoryId={isDailyLimit ? undefined : budgetId}
                    submitLabel="Save Changes"
                    loading={submitting}
                    onSubmit={handleSubmit}
                    onCancel={() => router.back()}
                />
            </View>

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

            {!isDailyLimit ? (
                <View style={styles.clearSection}>
                    <Text
                        style={[
                            theme.typography.caption,
                            { color: theme.colors.textMuted },
                        ]}
                    >
                        Removing this budget will not delete the category or its
                        expenses.
                    </Text>

                    <Pressable
                        accessibilityRole="button"
                        disabled={submitting}
                        onPress={() => setShowClearDialog(true)}
                        style={({ pressed }) => [
                            styles.clearButton,
                            {
                                borderColor: theme.colors.danger,
                                borderRadius: theme.radius.md,
                                opacity: pressed || submitting ? 0.65 : 1,
                            },
                        ]}
                    >
                        <Text
                            style={[
                                theme.typography.body,
                                styles.clearButtonText,
                                { color: theme.colors.danger },
                            ]}
                        >
                            Clear Category Budget
                        </Text>
                    </Pressable>
                </View>
            ) : null}

            <ConfirmationDialog
                visible={showClearDialog}
                title="Clear category budget?"
                message={`This will remove the monthly budget for ${screenTitle}. Your category and recorded expenses will remain unchanged.`}
                confirmLabel="Clear Budget"
                cancelLabel="Keep Budget"
                destructive
                loading={submitting}
                onConfirm={handleClearBudget}
                onCancel={() => setShowClearDialog(false)}
            />
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    formSection: {
        marginTop: 24,
    },
    errorText: {
        marginTop: 16,
    },
    clearSection: {
        gap: 16,
        marginTop: 32,
        paddingTop: 24,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: "#D9DDE2",
    },
    clearButton: {
        minHeight: 48,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        paddingHorizontal: 16,
    },
    clearButtonText: {
        fontWeight: "600",
    },
});