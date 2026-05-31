import { getDateFilterRange, type TransactionDateFilter } from '@/features/transactions/date-filters'
import { supabase } from '@/lib/supabase/client'
import type { TransactionFormValues, TransactionSource, TransactionType } from '@/lib/validation/transactions'

export type Transaction = {
  id: string
  business_id: string
  amount: number
  type: TransactionType
  category: string
  payment_method: string
  description: string | null
  transaction_date: string
  customer: string | null
  source: TransactionSource
  created_at?: string
}

export type TransactionFilters = {
  date: TransactionDateFilter
  type: TransactionType | 'all'
}

const transactionSelect =
  'id, business_id, amount, type, category, payment_method, description, transaction_date, customer, source, created_at'

function sanitizeOptionalText(value: string | undefined) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function toTransactionPayload(values: TransactionFormValues, businessId: string) {
  return {
    amount: values.amount,
    business_id: businessId,
    category: values.category.trim(),
    customer: sanitizeOptionalText(values.customer),
    description: sanitizeOptionalText(values.description),
    payment_method: values.paymentMethod.trim(),
    source: values.source ?? 'manual',
    transaction_date: values.transactionDate,
    type: values.type,
  }
}

export async function listTransactions(businessId: string, filters: TransactionFilters) {
  let query = supabase
    .from('transactions')
    .select(transactionSelect)
    .eq('business_id', businessId)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  const range = getDateFilterRange(filters.date)

  if (range) {
    query = query.gte('transaction_date', range.start).lte('transaction_date', range.end)
  }

  if (filters.type !== 'all') {
    query = query.eq('type', filters.type)
  }

  const { data, error } = await query
  return { data: (data ?? []) as Transaction[], error }
}

export async function createTransaction(businessId: string, values: TransactionFormValues) {
  const { data, error } = await supabase
    .from('transactions')
    .insert(toTransactionPayload(values, businessId))
    .select(transactionSelect)
    .single()

  return { data: data as Transaction | null, error }
}

export async function updateTransaction(businessId: string, transactionId: string, values: TransactionFormValues) {
  const { data, error } = await supabase
    .from('transactions')
    .update(toTransactionPayload(values, businessId))
    .eq('business_id', businessId)
    .eq('id', transactionId)
    .select(transactionSelect)
    .single()

  return { data: data as Transaction | null, error }
}

export async function deleteTransaction(businessId: string, transactionId: string) {
  return supabase.from('transactions').delete().eq('business_id', businessId).eq('id', transactionId)
}
