import { z } from 'zod'

// Rules mirror the backend: required fields, a valid email, and the database
// column lengths. The backend sets no password policy, so none is invented here.

const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(255, 'Email must be at most 255 characters')
  .pipe(z.email('Enter a valid email address'))

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})

export type LoginValues = z.infer<typeof loginSchema>

export const signupSchema = z.object({
  first_name: z
    .string()
    .trim()
    .min(1, 'First name is required')
    .max(100, 'First name must be at most 100 characters'),
  last_name: z
    .string()
    .trim()
    .min(1, 'Last name is required')
    .max(100, 'Last name must be at most 100 characters'),
  email,
  password: z.string().min(1, 'Password is required'),
})

export type SignupValues = z.infer<typeof signupSchema>
