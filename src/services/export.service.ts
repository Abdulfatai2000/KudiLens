import { expenseRepository } from '@/repositories/expense.repository';
import { koboToNaira } from '@/utils/currency';
import { formatCsvDate, formatCsvTime } from '@/utils/date';

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Generates UTF-8 CSV content matching SRS Section 5.3:
 * Columns: date, time, category, note, amount_naira
 */
export const exportService = {
  async generateExpensesCsv(): Promise<{
    csv: string;
    rowCount: number;
    fileName: string;
  }> {
    const expenses = await expenseRepository.getAllExpenses();
    const header = 'date,time,category,note,amount_naira';

    const rows = expenses.map((expense) => {
      const date = formatCsvDate(expense.occurredAt);
      const time = formatCsvTime(expense.occurredAt);
      const category = escapeCsvCell(expense.category?.name ?? 'Misc');
      const note = escapeCsvCell(expense.note ?? '');
      const amountNaira = koboToNaira(expense.amountKobo).toFixed(2);
      return `${date},${time},${category},${note},${amountNaira}`;
    });

    const todaySlug = formatCsvDate(new Date()) || 'export';
    return {
      csv: [header, ...rows].join('\n'),
      rowCount: expenses.length,
      fileName: `kudilens-expenses-${todaySlug}.csv`,
    };
  },
};
