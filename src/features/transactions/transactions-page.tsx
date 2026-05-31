import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { FormField } from '@/features/auth/form-field'
import { useBusiness } from '@/features/business/business-context'
import { todayInputValue, type TransactionDateFilter } from '@/features/transactions/date-filters'
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
  type Transaction,
  type TransactionFilters,
} from '@/features/transactions/transaction-service'
import { calculateTransactionSummary } from '@/features/transactions/transaction-summary'
import { cn } from '@/lib/utils'
import { transactionSchema, type TransactionFormValues, type TransactionType } from '@/lib/validation/transactions'

const defaultValues: TransactionFormValues = {
  amount: 0,
  category: '',
  customer: '',
  description: '',
  paymentMethod: '',
  source: 'manual',
  transactionDate: todayInputValue(),
  type: 'sale',
}

const dateFilters: { label: string; value: TransactionDateFilter }[] = [
  { label: 'Zote / All', value: 'all' },
  { label: 'Leo / Today', value: 'today' },
  { label: 'Wiki hii / This week', value: 'week' },
  { label: 'Mwezi huu / This month', value: 'month' },
]

const typeFilters: { label: string; value: TransactionFilters['type'] }[] = [
  { label: 'Zote / All', value: 'all' },
  { label: 'Mauzo / Sale', value: 'sale' },
  { label: 'Matumizi / Expense', value: 'expense' },
]

const moneyFormatter = new Intl.NumberFormat('sw-TZ', {
  currency: 'TZS',
  maximumFractionDigits: 0,
  style: 'currency',
})

function toFormValues(transaction: Transaction): TransactionFormValues {
  return {
    amount: transaction.amount,
    category: transaction.category,
    customer: transaction.customer ?? '',
    description: transaction.description ?? '',
    paymentMethod: transaction.payment_method,
    source: transaction.source,
    transactionDate: transaction.transaction_date,
    type: transaction.type,
  }
}

export function TransactionsPage() {
  const { activeBusiness } = useBusiness()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [filters, setFilters] = useState<TransactionFilters>({ date: 'month', type: 'all' })
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues,
  })

  const loadTransactions = useCallback(async () => {
    if (!activeBusiness) {
      setTransactions([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)
    const { data, error: listError } = await listTransactions(activeBusiness.id, filters)

    if (listError) {
      setTransactions([])
      setError(listError.message)
      setIsLoading(false)
      return
    }

    setTransactions(data ?? [])
    setIsLoading(false)
  }, [activeBusiness, filters])

  useEffect(() => {
    void Promise.resolve().then(loadTransactions)
  }, [loadTransactions])

  const summary = useMemo(() => calculateTransactionSummary(transactions), [transactions])

  async function onSubmit(values: TransactionFormValues) {
    if (!activeBusiness) {
      setFormError('Hakuna biashara iliyochaguliwa / No active business selected.')
      return
    }

    setFormError(null)
    const result = editingTransaction
      ? await updateTransaction(activeBusiness.id, editingTransaction.id, values)
      : await createTransaction(activeBusiness.id, values)

    if (result.error) {
      setFormError(result.error.message)
      return
    }

    reset(defaultValues)
    setEditingTransaction(null)
    await loadTransactions()
  }

  function startEditing(transaction: Transaction) {
    setFormError(null)
    setEditingTransaction(transaction)
    reset(toFormValues(transaction))
  }

  function cancelEditing() {
    setFormError(null)
    setEditingTransaction(null)
    reset(defaultValues)
  }

  async function handleDelete(transaction: Transaction) {
    if (!activeBusiness) {
      return
    }

    setDeletingId(transaction.id)
    setError(null)
    const { error: deleteError } = await deleteTransaction(activeBusiness.id, transaction.id)

    if (deleteError) {
      setError(deleteError.message)
      setDeletingId(null)
      return
    }

    setDeletingId(null)
    await loadTransactions()
  }

  function setDateFilter(date: TransactionDateFilter) {
    setFilters((current) => ({ ...current, date }))
  }

  function setTypeFilter(type: TransactionType | 'all') {
    setFilters((current) => ({ ...current, type }))
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-950">Transactions</h1>
            <p className="mt-1 text-sm text-slate-600">Rekodi mauzo na matumizi kwa biashara uliyochagua.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs sm:min-w-80">
            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-800">
              <p>Sales</p>
              <p className="mt-1 font-semibold">{moneyFormatter.format(summary.salesTotal)}</p>
            </div>
            <div className="rounded-lg bg-red-50 p-3 text-red-800">
              <p>Expenses</p>
              <p className="mt-1 font-semibold">{moneyFormatter.format(summary.expensesTotal)}</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-3 text-blue-800">
              <p>Net</p>
              <p className="mt-1 font-semibold">{moneyFormatter.format(summary.netTotal)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-lg border bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-950">{editingTransaction ? 'Hariri transaction' : 'Ongeza transaction'}</h2>
        <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
          {formError ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{formError}</p> : null}

          <fieldset className="space-y-2 sm:col-span-2">
            <legend className="text-sm font-medium text-slate-800">Aina / Type</legend>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-700 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                <input className="h-4 w-4 accent-blue-600" disabled={isSubmitting} type="radio" value="sale" {...register('type')} />
                <span>Mauzo / Sale</span>
              </label>
              <label className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-700 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                <input className="h-4 w-4 accent-blue-600" disabled={isSubmitting} type="radio" value="expense" {...register('type')} />
                <span>Matumizi / Expense</span>
              </label>
            </div>
            {errors.type?.message ? <p className="text-sm text-red-600">{errors.type.message}</p> : null}
          </fieldset>

          <FormField disabled={isSubmitting} error={errors.amount?.message} id="amount" inputMode="decimal" label="Kiasi / Amount" min="0" step="0.01" type="number" {...register('amount', { valueAsNumber: true })} />
          <FormField disabled={isSubmitting} error={errors.transactionDate?.message} id="transactionDate" label="Tarehe / Date" type="date" {...register('transactionDate')} />
          <FormField disabled={isSubmitting} error={errors.category?.message} id="category" label="Kundi / Category" type="text" {...register('category')} />
          <FormField disabled={isSubmitting} error={errors.paymentMethod?.message} id="paymentMethod" label="Njia ya malipo / Payment method" type="text" {...register('paymentMethod')} />
          <FormField disabled={isSubmitting} error={errors.customer?.message} id="customer" label="Mteja (si lazima) / Customer optional" type="text" {...register('customer')} />

          <div className="space-y-2 sm:col-span-2">
            <label className="text-sm font-medium text-slate-800" htmlFor="description">
              Maelezo / Description
            </label>
            <textarea
              className={cn(
                'min-h-24 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-950 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500',
                errors.description && 'border-red-500 focus:border-red-500 focus:ring-red-100',
              )}
              disabled={isSubmitting}
              id="description"
              {...register('description')}
            />
            {errors.description?.message ? <p className="text-sm text-red-600">{errors.description.message}</p> : null}
          </div>

          <input type="hidden" value="manual" {...register('source')} />

          <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row">
            <Button className="h-11 flex-1" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Inahifadhi...' : editingTransaction ? 'Hifadhi mabadiliko' : 'Hifadhi transaction'}
            </Button>
            {editingTransaction ? (
              <Button className="h-11 flex-1" disabled={isSubmitting} onClick={cancelEditing} type="button" variant="outline">
                Ghairi / Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-lg border bg-white p-4 shadow-sm sm:p-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Transaction list</h2>
            <p className="mt-1 text-sm text-slate-600">Data inapakuliwa moja kwa moja kutoka Supabase kwa biashara hii.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {dateFilters.map((filter) => (
              <Button key={filter.value} onClick={() => setDateFilter(filter.value)} type="button" variant={filters.date === filter.value ? 'default' : 'outline'} size="sm">
                {filter.label}
              </Button>
            ))}
            {typeFilters.map((filter) => (
              <Button key={filter.value} onClick={() => setTypeFilter(filter.value)} type="button" variant={filters.type === filter.value ? 'default' : 'outline'} size="sm">
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

        {isLoading ? (
          <div className="mt-6 rounded-lg border border-dashed p-6 text-center" role="status" aria-live="polite">
            <p className="text-sm font-medium text-slate-900">Inapakia transactions...</p>
            <p className="mt-1 text-xs text-slate-500">Loading records from Supabase.</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed p-6 text-center">
            <p className="text-sm font-medium text-slate-900">Hakuna transactions bado.</p>
            <p className="mt-1 text-xs text-slate-500">No records match the selected filters.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {transactions.map((transaction) => (
              <article className="rounded-lg border p-4" key={transaction.id}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className={cn('text-sm font-semibold', transaction.type === 'sale' ? 'text-emerald-700' : 'text-red-700')}>
                      {transaction.type === 'sale' ? 'Sale' : 'Expense'} · {moneyFormatter.format(transaction.amount)}
                    </p>
                    <p className="mt-1 text-sm text-slate-900">{transaction.category}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {transaction.transaction_date} · {transaction.payment_method} · {transaction.source}
                    </p>
                    {transaction.customer ? <p className="mt-1 text-xs text-slate-500">Customer: {transaction.customer}</p> : null}
                    {transaction.description ? <p className="mt-2 text-sm text-slate-600">{transaction.description}</p> : null}
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => startEditing(transaction)} type="button" variant="outline" size="sm">
                      Edit
                    </Button>
                    <Button disabled={deletingId === transaction.id} onClick={() => void handleDelete(transaction)} type="button" variant="outline" size="sm">
                      {deletingId === transaction.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
