import { describe, expect, it } from 'vitest'
import { calculateTransactionSummary } from '@/features/transactions/transaction-summary'

describe('calculateTransactionSummary', () => {
  it('calculates sales, expenses, net total, and count', () => {
    const summary = calculateTransactionSummary([
      { amount: 15000, type: 'sale' },
      { amount: 5000, type: 'expense' },
      { amount: 7000, type: 'sale' },
    ])

    expect(summary).toEqual({
      expensesTotal: 5000,
      netTotal: 17000,
      salesTotal: 22000,
      transactionCount: 3,
    })
  })

  it('returns zero totals for an empty transaction list', () => {
    expect(calculateTransactionSummary([])).toEqual({
      expensesTotal: 0,
      netTotal: 0,
      salesTotal: 0,
      transactionCount: 0,
    })
  })
})
