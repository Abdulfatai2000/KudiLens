import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useCallback } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { AppHeader } from "@/components/common/AppHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { ScreenContainer } from "@/components/common/ScreenContainer";
import { useBudgets } from "@/hooks/useBudgets";
import { useCategories } from "@/hooks/useCategories";
import { useTheme } from "@/hooks/useTheme";
import { formatNaira } from "@/utils/currency";

function ProgressBar({
    percentage,
    color,
}: {
    percentage: number;
    color: string;
}) {
    const { theme } = useTheme();
    const progress = Math.min(Math.max(percentage, 0), 100);

    return (
        <View
            style={[
                styles.progressTrack,
                { backgroundColor: theme.colors.soft },
            ]}
        >
            <View
                style={[
                    styles.progressFill,
                    {
                        width: `${progress}%`,
                        backgroundColor: color,
                    },
                ]}
            />
        </View>
    );
}

function getBudgetColor(
    isExceeded: boolean,
    isWarning: boolean,
    primary: string,
    danger: string,
) {
    if (isExceeded) return danger;
    if (isWarning) return "#D99A28";
    return primary;
}

export default function BudgetsScreen() {
    const { theme } = useTheme();
    const { dailyBudget, categoryBudgets, loading, error, refresh } =
        useBudgets();
    const { categories } = useCategories();

    const openDailyLimit = useCallback(() => {
        router.push("/budget/daily_limit");
    }, []);

    const openCategoryBudget = useCallback((id: string) => {
        router.push({
            pathname: "/budget/[budgetId]",
            params: { budgetId: id },
        });
    }, []);

    const openCreateBudget = useCallback(() => {
        router.push("/budget/create");
    }, []);

    const openCategories = useCallback(() => {
        router.push("/categories");
    }, []);

    const dailyColor = dailyBudget
        ? getBudgetColor(
              dailyBudget.isExceeded,
              dailyBudget.isWarning,
              theme.colors.primary,
              theme.colors.danger,
          )
        : theme.colors.primary;

    return (
        <ScreenContainer scrollable>
            <AppHeader
                title="Budgets"
                subtitle="Stay on top of your spending"
            />

            {loading && !dailyBudget && categoryBudgets.length === 0 ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator
                        size="large"
                        color={theme.colors.primary}
                    />
                    <Text
                        style={[
                            theme.typography.caption,
                            { color: theme.colors.textMuted },
                        ]}
                    >
                        Loading your budgets...
                    </Text>
                </View>
            ) : (
                <>
                    {error ? (
                        <View
                            style={[
                                styles.errorBox,
                                {
                                    backgroundColor: theme.colors.dangerBg,
                                    borderColor: theme.colors.line,
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    theme.typography.body,
                                    { color: theme.colors.dangerText },
                                ]}
                            >
                                {error}
                            </Text>
                            <Pressable onPress={() => void refresh()}>
                                <Text
                                    style={[
                                        theme.typography.body,
                                        styles.retryText,
                                        { color: theme.colors.dangerText },
                                    ]}
                                >
                                    Try again
                                </Text>
                            </Pressable>
                        </View>
                    ) : null}

                    <View style={styles.section}>
                        <View style={styles.sectionHeading}>
                            <Text
                                style={[
                                    theme.typography.sectionTitle,
                                    { color: theme.colors.text },
                                ]}
                            >
                                Daily Spending Limit
                            </Text>
                            <Text
                                style={[
                                    theme.typography.caption,
                                    { color: theme.colors.textMuted },
                                ]}
                            >
                                Resets daily
                            </Text>
                        </View>

                        <Pressable
                            accessibilityRole="button"
                            onPress={openDailyLimit}
                            style={({ pressed }) => [
                                styles.dailyCard,
                                {
                                    backgroundColor: theme.colors.card,
                                    borderColor: theme.colors.line,
                                    borderRadius: theme.radius.lg,
                                    padding: theme.spacing.cardPadding,
                                    opacity: pressed ? 0.85 : 1,
                                },
                                theme.shadows.card,
                            ]}
                        >
                            <View style={styles.dailyTopRow}>
                                <View
                                    style={[
                                        styles.dailyIcon,
                                        {
                                            backgroundColor: theme.colors.soft,
                                            borderRadius: theme.radius.md,
                                        },
                                    ]}
                                >
                                    <Ionicons
                                        name="wallet-outline"
                                        size={22}
                                        color={theme.colors.primary}
                                    />
                                </View>

                                <View style={styles.dailyAmountWrapper}>
                                    <Text
                                        style={[
                                            theme.typography.caption,
                                            { color: theme.colors.textMuted },
                                        ]}
                                    >
                                        {dailyBudget
                                            ? "Spent today"
                                            : "No daily limit set"}
                                    </Text>
                                    <Text
                                        style={[
                                            theme.typography.displayAmount,
                                            { color: theme.colors.text },
                                        ]}
                                    >
                                        {formatNaira(
                                            dailyBudget?.spentKobo ?? 0,
                                        )}
                                    </Text>
                                </View>

                                <Ionicons
                                    name="chevron-forward"
                                    size={20}
                                    color={theme.colors.textMuted}
                                />
                            </View>

                            {dailyBudget ? (
                                <>
                                    <View style={styles.dailyLimitRow}>
                                        <Text
                                            style={[
                                                theme.typography.caption,
                                                {
                                                    color: theme.colors
                                                        .textMuted,
                                                },
                                            ]}
                                        >
                                            Daily limit
                                        </Text>
                                        <Text
                                            style={[
                                                theme.typography.body,
                                                {
                                                    color: theme.colors.text,
                                                    fontWeight: "600",
                                                },
                                            ]}
                                        >
                                            {formatNaira(dailyBudget.limitKobo)}
                                        </Text>
                                    </View>

                                    <ProgressBar
                                        percentage={dailyBudget.percentage}
                                        color={dailyColor}
                                    />

                                    <View style={styles.progressFooter}>
                                        <Text
                                            style={[
                                                theme.typography.caption,
                                                { color: dailyColor },
                                            ]}
                                        >
                                            {dailyBudget.isExceeded
                                                ? `Over by ${formatNaira(dailyBudget.overAmountKobo)}`
                                                : `${Math.round(dailyBudget.percentage)}% used`}
                                        </Text>
                                        <Text
                                            style={[
                                                theme.typography.caption,
                                                {
                                                    color: theme.colors
                                                        .textMuted,
                                                },
                                            ]}
                                        >
                                            {formatNaira(
                                                Math.max(
                                                    dailyBudget.limitKobo -
                                                        dailyBudget.spentKobo,
                                                    0,
                                                ),
                                            )}{" "}
                                            left
                                        </Text>
                                    </View>
                                </>
                            ) : (
                                <Text
                                    style={[
                                        theme.typography.body,
                                        {
                                            color: theme.colors.textMuted,
                                            marginTop: theme.spacing.md,
                                        },
                                    ]}
                                >
                                    Set a daily spending limit to keep your
                                    expenses in check.
                                </Text>
                            )}

                            <View style={styles.cardAction}>
                                <Text
                                    style={[
                                        theme.typography.caption,
                                        {
                                            color: theme.colors.primary,
                                            fontWeight: "600",
                                        },
                                    ]}
                                >
                                    {dailyBudget
                                        ? "Adjust daily limit"
                                        : "Set daily limit"}
                                </Text>
                            </View>
                        </Pressable>
                    </View>

                    <View style={styles.section}>
                        <View style={styles.sectionHeading}>
                            <View>
                                <Text
                                    style={[
                                        theme.typography.sectionTitle,
                                        { color: theme.colors.text },
                                    ]}
                                >
                                    Category Budgets
                                </Text>
                                <Text
                                    style={[
                                        theme.typography.caption,
                                        {
                                            color: theme.colors.textMuted,
                                            marginTop: 3,
                                        },
                                    ]}
                                >
                                    Monthly limits · Resets on the 1st
                                </Text>
                            </View>

                            <Text
                                style={[
                                    theme.typography.caption,
                                    { color: theme.colors.textMuted },
                                ]}
                            >
                                {categoryBudgets.length} active
                            </Text>
                        </View>

                        {categoryBudgets.length > 0 ? (
                            <View style={styles.budgetList}>
                                {categoryBudgets.map((budget) => {
                                    const category = categories.find(
                                        (item) => item.id === budget.id,
                                    );
                                    const color = getBudgetColor(
                                        budget.isExceeded,
                                        budget.isWarning,
                                        budget.color ?? theme.colors.primary,
                                        theme.colors.danger,
                                    );

                                    return (
                                        <Pressable
                                            key={budget.id}
                                            accessibilityRole="button"
                                            onPress={() =>
                                                openCategoryBudget(budget.id)
                                            }
                                            style={({ pressed }) => [
                                                styles.categoryCard,
                                                {
                                                    backgroundColor:
                                                        theme.colors.card,
                                                    borderColor:
                                                        theme.colors.line,
                                                    borderRadius:
                                                        theme.radius.lg,
                                                    padding:
                                                        theme.spacing
                                                            .cardPadding,
                                                    opacity: pressed ? 0.85 : 1,
                                                },
                                            ]}
                                        >
                                            <View style={styles.categoryTopRow}>
                                                <View
                                                    style={
                                                        styles.categoryIdentity
                                                    }
                                                >
                                                    <View
                                                        style={[
                                                            styles.categoryIcon,
                                                            {
                                                                backgroundColor: `${budget.color ?? theme.colors.primary}18`,
                                                                borderRadius:
                                                                    theme.radius
                                                                        .md,
                                                            },
                                                        ]}
                                                    >
                                                        <Ionicons
                                                            name="pricetag-outline"
                                                            size={19}
                                                            color={
                                                                budget.color ??
                                                                theme.colors
                                                                    .primary
                                                            }
                                                        />
                                                    </View>

                                                    <View
                                                        style={
                                                            styles.categoryNameWrapper
                                                        }
                                                    >
                                                        <Text
                                                            numberOfLines={1}
                                                            style={[
                                                                theme.typography
                                                                    .body,
                                                                {
                                                                    color: theme
                                                                        .colors
                                                                        .text,
                                                                    fontWeight:
                                                                        "600",
                                                                },
                                                            ]}
                                                        >
                                                            {category?.name ??
                                                                budget.label}
                                                        </Text>
                                                        <Text
                                                            style={[
                                                                theme.typography
                                                                    .caption,
                                                                {
                                                                    color: theme
                                                                        .colors
                                                                        .textMuted,
                                                                    marginTop: 2,
                                                                },
                                                            ]}
                                                        >
                                                            {formatNaira(
                                                                budget.spentKobo,
                                                            )}{" "}
                                                            of{" "}
                                                            {formatNaira(
                                                                budget.limitKobo,
                                                            )}
                                                        </Text>
                                                    </View>
                                                </View>

                                                <Ionicons
                                                    name="chevron-forward"
                                                    size={19}
                                                    color={
                                                        theme.colors.textMuted
                                                    }
                                                />
                                            </View>

                                            <ProgressBar
                                                percentage={budget.percentage}
                                                color={color}
                                            />

                                            <View style={styles.progressFooter}>
                                                <Text
                                                    style={[
                                                        theme.typography
                                                            .caption,
                                                        { color },
                                                    ]}
                                                >
                                                    {budget.isExceeded
                                                        ? `Over by ${formatNaira(budget.overAmountKobo)}`
                                                        : `${Math.round(budget.percentage)}% used`}
                                                </Text>
                                                <Text
                                                    style={[
                                                        theme.typography
                                                            .caption,
                                                        {
                                                            color: theme.colors
                                                                .textMuted,
                                                        },
                                                    ]}
                                                >
                                                    {formatNaira(
                                                        Math.max(
                                                            budget.limitKobo -
                                                                budget.spentKobo,
                                                            0,
                                                        ),
                                                    )}{" "}
                                                    left
                                                </Text>
                                            </View>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        ) : (
                            <EmptyState
                                iconName="pie-chart-outline"
                                title="No category budgets yet"
                                message="Set monthly spending limits for your categories and keep your expenses under control."
                                actionLabel="Create category budget"
                                onAction={openCreateBudget}
                                style={{
                                    backgroundColor: theme.colors.card,
                                    borderRadius: theme.radius.lg,
                                    marginTop: theme.spacing.md,
                                }}
                            />
                        )}
                    </View>

                    <Pressable
                        accessibilityRole="button"
                        onPress={openCreateBudget}
                        style={({ pressed }) => [
                            styles.primaryAction,
                            {
                                backgroundColor: theme.colors.primary,
                                borderRadius: theme.radius.md,
                                opacity: pressed ? 0.8 : 1,
                            },
                        ]}
                    >
                        <Ionicons
                            name="options-outline"
                            size={19}
                            color={theme.colors.onPrimary}
                        />
                        <Text
                            style={[
                                theme.typography.body,
                                {
                                    color: theme.colors.onPrimary,
                                    fontWeight: "600",
                                },
                            ]}
                        >
                            Adjust Budgets
                        </Text>
                    </Pressable>

                    <Pressable
                        accessibilityRole="button"
                        onPress={openCategories}
                        style={({ pressed }) => [
                            styles.manageLink,
                            { opacity: pressed ? 0.65 : 1 },
                        ]}
                    >
                        <Ionicons
                            name="settings-outline"
                            size={18}
                            color={theme.colors.primary}
                        />
                        <Text
                            style={[
                                theme.typography.body,
                                {
                                    color: theme.colors.primary,
                                    fontWeight: "600",
                                },
                            ]}
                        >
                            Manage Categories & Bills
                        </Text>
                        <Ionicons
                            name="chevron-forward"
                            size={18}
                            color={theme.colors.primary}
                        />
                    </Pressable>
                </>
            )}
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    section: {
        marginTop: 20,
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    dailyCard: {
        borderWidth: 1,
    },
    dailyTopRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    dailyIcon: {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
    },
    dailyAmountWrapper: {
        flex: 1,
    },
    dailyLimitRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 20,
        marginBottom: 10,
    },
    progressTrack: {
        width: "100%",
        height: 8,
        borderRadius: 20,
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: 20,
    },
    progressFooter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 9,
    },
    cardAction: {
        alignItems: "flex-end",
        marginTop: 16,
    },
    budgetList: {
        gap: 12,
    },
    categoryCard: {
        borderWidth: 1,
    },
    categoryTopRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 15,
    },
    categoryIdentity: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 11,
    },
    categoryIcon: {
        width: 42,
        height: 42,
        alignItems: "center",
        justifyContent: "center",
    },
    categoryNameWrapper: {
        flex: 1,
    },
    primaryAction: {
        minHeight: 52,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 24,
    },
    manageLink: {
        minHeight: 52,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
        marginTop: 8,
        marginBottom: 12,
    },
    loadingContainer: {
        flex: 1,
        minHeight: 260,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    errorBox: {
        padding: 14,
        borderWidth: 1,
        borderRadius: 12,
        marginTop: 12,
    },
    retryText: {
        fontWeight: "700",
        marginTop: 8,
    },
});
