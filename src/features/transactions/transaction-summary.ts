import type { Transaction } from '@/features/transactions/transaction-service'

export type TransactionSummary = {
  salesTotal: number
  expensesTotal: number
  netTotal: number
  transactionCount: number
}

export function calculateTransactionSummary(transactions: Pick<Transaction, 'amount' | 'type'>[]): TransactionSummary {
  return transactions.reduce<TransactionSummary>(
    (summary, transaction) => {
      if (transaction.type === 'sale') {
        summary.salesTotal += transaction.amount
      } else {
        summary.expensesTotal += transaction.amount
      }

      summary.netTotal = summary.salesTotal - summary.expensesTotal
      summary.transactionCount += 1
      return summary
    },
    { expensesTotal: 0, netTotal: 0, salesTotal: 0, transactionCount: 0 },
  )
}
