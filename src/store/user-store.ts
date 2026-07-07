"use client"

import { create } from "zustand"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

export interface UserProfile {
  id: string
  phone: string
  name: string
  family: string
  email: string
  rank?: number
  addresses: Address[]
  notificationPrefs: NotificationPrefs
  savedSearches: SavedSearch[]
  cardNumber?: string
  createdAt: string
  updatedAt: string
}

export interface Address {
  id: string
  label: string
  city: string
  address: string
  postalCode: string
  isDefault: boolean
}

export interface NotificationPrefs {
  orderUpdates: boolean
  priceDrops: boolean
  newArrivals: boolean
  newsletter: boolean
  sms: boolean
  email: boolean
}

export interface SavedSearch {
  id: string
  query: string
  category?: string
  createdAt: number
}

interface UserState {
  user: UserProfile | null
  supabaseUser: User | null
  isAuthenticated: boolean
  loading: boolean

  initialize: () => Promise<void>
  sendOtp: (identifier: string, type?: "phone" | "email") => Promise<{ success: boolean; message?: string }>
  verifyOtp: (identifier: string, code: string, type?: "phone" | "email") => Promise<boolean>
  loginWithPassword: (email: string, password: string) => Promise<{ success: boolean; message?: string }>
  registerWithPassword: (email: string, password: string, name?: string) => Promise<{ success: boolean; message?: string }>
  logout: () => Promise<void>
  updateProfile: (data: Partial<UserProfile>) => void
  addAddress: (address: Omit<Address, "id">) => void
  removeAddress: (id: string) => void
  setDefaultAddress: (id: string) => void
  updateNotifications: (prefs: Partial<NotificationPrefs>) => void
  addSavedSearch: (query: string, category?: string) => void
  removeSavedSearch: (id: string) => void
}

const defaultPrefs: NotificationPrefs = {
  orderUpdates: true,
  priceDrops: true,
  newArrivals: false,
  newsletter: false,
  sms: true,
  email: false,
}

function mapSupabaseUser(su: User): UserProfile {
  const meta = su.user_metadata || {}
  return {
    id: su.id,
    phone: su.phone || meta.phone || "",
    name: meta.name || "",
    family: meta.family || "",
    email: su.email || meta.email || "",
    rank: meta.rank || 1,
    addresses: meta.addresses || [],
    notificationPrefs: { ...defaultPrefs, ...meta.notificationPrefs },
    savedSearches: meta.savedSearches || [],
    cardNumber: meta.cardNumber || "",
    createdAt: su.created_at || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export const useUserStore = create<UserState>()((set, get) => ({
  user: null,
  supabaseUser: null,
  isAuthenticated: false,
  loading: true,

  initialize: async () => {
    const supabase = createClient()
    if (!supabase) {
      set({ loading: false })
      return
    }
    try {
      const { data } = await supabase.auth.getUser()
      if (data?.user) {
        set({
          supabaseUser: data.user,
          user: mapSupabaseUser(data.user),
          isAuthenticated: true,
          loading: false,
        })
      } else {
        set({ loading: false })
      }

      supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          set({
            supabaseUser: session.user,
            user: mapSupabaseUser(session.user),
            isAuthenticated: true,
          })
        } else {
          set({ supabaseUser: null, user: null, isAuthenticated: false })
        }
      })
    } catch {
      set({ loading: false })
    }
  },

  sendOtp: async (identifier, type = "phone") => {
    const supabase = createClient()
    if (!supabase) return { success: false, message: "سرویس احراز هویت در دسترس نیست" }
    try {
      const options = type === "phone"
        ? { phone: identifier }
        : { email: identifier }

      const { error } = await supabase.auth.signInWithOtp(options)
      if (error) return { success: false, message: error.message }
      return { success: true, message: "کد تایید ارسال شد" }
    } catch {
      return { success: false, message: "خطا در ارتباط با سرور احراز هویت" }
    }
  },

  verifyOtp: async (identifier, code, type = "phone") => {
    const supabase = createClient()
    if (!supabase) return false
    try {
      const options = type === "phone"
        ? { phone: identifier, token: code, type: "sms" as const }
        : { email: identifier, token: code, type: "email" as const }

      const { data, error } = await supabase.auth.verifyOtp(options)
      if (error || !data.user) return false

      set({
        supabaseUser: data.user,
        user: mapSupabaseUser(data.user),
        isAuthenticated: true,
      })
      return true
    } catch {
      return false
    }
  },

  loginWithPassword: async (email, password) => {
    const supabase = createClient()
    if (!supabase) return { success: false, message: "سرویس احراز هویت در دسترس نیست" }
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return { success: false, message: error.message }

      set({
        supabaseUser: data.user,
        user: mapSupabaseUser(data.user),
        isAuthenticated: true,
      })
      return { success: true }
    } catch {
      return { success: false, message: "خطا در ارتباط با سرور" }
    }
  },

  registerWithPassword: async (email, password, name) => {
    const supabase = createClient()
    if (!supabase) return { success: false, message: "سرویس احراز هویت در دسترس نیست" }
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: name ? { data: { name } } : undefined,
      })
      if (error) return { success: false, message: error.message }

      if (data.user) {
        set({
          supabaseUser: data.user,
          user: mapSupabaseUser(data.user),
          isAuthenticated: true,
        })
      }
      return { success: true, message: "ثبت‌نام با موفقیت انجام شد" }
    } catch {
      return { success: false, message: "خطا در ارتباط با سرور" }
    }
  },

  logout: async () => {
    const supabase = createClient()
    if (!supabase) {
      set({ supabaseUser: null, user: null, isAuthenticated: false })
      return
    }
    try {
      await supabase.auth.signOut()
    } catch {
      // ignore network errors on logout
    } finally {
      set({ supabaseUser: null, user: null, isAuthenticated: false })
    }
  },

  updateProfile: (data) => {
    const current = get().user
    if (!current) return
    set({
      user: { ...current, ...data, updatedAt: new Date().toISOString() },
    })
  },

  addAddress: (address) => {
    const current = get().user
    if (!current) return
    const newAddr: Address = { ...address, id: `addr-${Date.now()}` }
    if (newAddr.isDefault) {
      current.addresses = current.addresses.map((a) => ({ ...a, isDefault: false }))
    }
    set({
      user: {
        ...current,
        addresses: [...current.addresses, newAddr],
        updatedAt: new Date().toISOString(),
      },
    })
  },

  removeAddress: (id) => {
    const current = get().user
    if (!current) return
    set({
      user: {
        ...current,
        addresses: current.addresses.filter((a) => a.id !== id),
        updatedAt: new Date().toISOString(),
      },
    })
  },

  setDefaultAddress: (id) => {
    const current = get().user
    if (!current) return
    set({
      user: {
        ...current,
        addresses: current.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
        updatedAt: new Date().toISOString(),
      },
    })
  },

  updateNotifications: (prefs) => {
    const current = get().user
    if (!current) return
    set({
      user: {
        ...current,
        notificationPrefs: { ...current.notificationPrefs, ...prefs },
        updatedAt: new Date().toISOString(),
      },
    })
  },

  addSavedSearch: (query, category) => {
    const current = get().user
    if (!current) return
    const item: SavedSearch = { id: `ss-${Date.now()}`, query, category, createdAt: Date.now() }
    set({
      user: {
        ...current,
        savedSearches: [...current.savedSearches, item].slice(0, 10),
        updatedAt: new Date().toISOString(),
      },
    })
  },

  removeSavedSearch: (id) => {
    const current = get().user
    if (!current) return
    set({
      user: {
        ...current,
        savedSearches: current.savedSearches.filter((s) => s.id !== id),
        updatedAt: new Date().toISOString(),
      },
    })
  },
}))
