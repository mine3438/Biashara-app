import { z } from 'zod'

export const transactionTypes = ['sale', 'expense'] as const
export const transactionSources = ['manual'] as const

export const transactionSchema = z.object({
  amount: z.number().positive('Weka kiasi sahihi / Enter an amount greater than zero.'),
  type: z.enum(transactionTypes, { error: 'Chagua mauzo au matumizi / Choose sale or expense.' }),
  category: z.string().trim().min(2, 'Weka kundi / Enter a category.'),
  paymentMethod: z.string().trim().min(2, 'Weka njia ya malipo / Enter a payment method.'),
  description: z.string().trim().max(500, 'Maelezo ni marefu sana / Description is too long.').optional().or(z.literal('')),
  transactionDate: z.string().min(1, 'Chagua tarehe / Choose a date.'),
  customer: z.string().trim().max(120, 'Jina ni refu sana / Customer name is too long.').optional().or(z.literal('')),
  source: z.enum(transactionSources),
})

export type TransactionFormValues = z.infer<typeof transactionSchema>
export type TransactionType = (typeof transactionTypes)[number]
export type TransactionSource = (typeof transactionSources)[number]
