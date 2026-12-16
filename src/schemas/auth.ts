import { z } from 'zod'

export const LoginSchema = z.object({
    email: z.email({ error: 'Некорректный email' }),
    password: z.string().min(8, 'Пароль должен содержать минимум 8 символов'),
})

export const RegisterSchema = z.object({
    email: z.email({ error: 'Некорректный email' }),
    password: z.string().min(8, 'Пароль должен содержать минимум 8 символов'),
    passwordConfirm: z.string(),
}).refine((data) => data.password === data.passwordConfirm, {
    message: 'Пароли не совпадают',
    path: ['passwordConfirm'],
})

export type LoginInput = z.infer<typeof LoginSchema>
export type RegisterInput = z.infer<typeof RegisterSchema>
