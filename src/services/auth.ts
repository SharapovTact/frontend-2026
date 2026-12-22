import type { AuthRecord } from 'pocketbase'
import { pb } from './pocketbase'

async function register(email: string, password: string, passwordConfirm: string): Promise<AuthRecord> {
    await pb.collection('users').create({
        email,
        name: email,
        password,
        passwordConfirm,
    })

    return login(email, password)
}

async function login(email: string, password: string): Promise<AuthRecord> {
    const auth = await pb.collection('users').authWithPassword(email, password)
    return auth.record
}

function logout(): void {
    pb.authStore.clear()
}

function getAuth(): AuthRecord | null {
    return pb.authStore.record
}

function isAuthenticated(): boolean {
    return pb.authStore.isValid
}

export {
    register,
    login,
    logout,
    getAuth,
    isAuthenticated,
}