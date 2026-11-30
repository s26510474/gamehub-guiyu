import { z } from 'zod'

export const signUpSchema = z.object({
  username: z.string()
    .min(3, '使用者名稱至少需要 3 個字元')
    .max(20, '使用者名稱最多 20 個字元')
    .regex(/^[a-zA-Z0-9_]+$/, '只能使用英文字母、數字和底線'),
  email: z.string().email('請輸入有效的電子郵件'),
  password: z.string()
    .min(8, '密碼至少需要 8 個字元')
    .max(100, '密碼最大 100 個字元'),
})

export const signInSchema = z.object({
  email: z.string().email('請輸入有效的電子郵件'),
  password: z.string().min(1, '請輸入密碼'),
})

export type SignUpFormData = z.infer<typeof signUpSchema>
export type SignInFormData = z.infer<typeof signInSchema>