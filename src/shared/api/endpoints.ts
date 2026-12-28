export const endpoints = {
  auth: {
    me: '/auth/me',
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  users: {
    me: '/users/me',
  },
  products: {
    search: (q: string, page = 1, limit = 20) =>
      `/products/search?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`,
    byId: (id: string) => `/products/${id}`,
    byIds: (ids: string[]) => `/products?ids=${ids.map(encodeURIComponent).join(',')}`,
    create: '/products',
    resubmit: (id: string) => `/products/${id}/resubmit`,
  },
  dishes: {
    list: (page = 1, limit = 20) => `/dishes?page=${page}&limit=${limit}`,
    byId: (id: string) => `/dishes/${id}`,
    create: '/dishes',
    update: (id: string) => `/dishes/${id}`,
    remove: (id: string) => `/dishes/${id}`,
  },
  meals: {
    list: (params: {
      date?: string
      from?: string
      to?: string
      mealType?: string
      page?: number
      limit?: number
    }) => {
      const sp = new URLSearchParams()
      if (params.date) sp.set('date', params.date)
      if (params.from) sp.set('from', params.from)
      if (params.to) sp.set('to', params.to)
      if (params.mealType) sp.set('mealType', params.mealType)
      sp.set('page', String(params.page ?? 1))
      sp.set('limit', String(params.limit ?? 100))
      return `/meals?${sp.toString()}`
    },
    summary: (params: { date?: string; from?: string; to?: string }) => {
      const sp = new URLSearchParams()
      if (params.date) sp.set('date', params.date)
      if (params.from) sp.set('from', params.from)
      if (params.to) sp.set('to', params.to)
      return `/meals/summary?${sp.toString()}`
    },
    create: '/meals',
    update: (id: string) => `/meals/${id}`,
    remove: (id: string) => `/meals/${id}`,
  },
  weights: {
    list: (params: { from?: string; to?: string; page?: number; limit?: number }) => {
      const sp = new URLSearchParams()
      if (params.from) sp.set('from', params.from)
      if (params.to) sp.set('to', params.to)
      sp.set('page', String(params.page ?? 1))
      sp.set('limit', String(params.limit ?? 20))
      return `/weights?${sp.toString()}`
    },
    latest: '/weights/latest',
    create: '/weights',
    update: (id: string) => `/weights/${id}`,
    remove: (id: string) => `/weights/${id}`,
  },
  stats: {
    progress: (from: string, to: string) =>
      `/stats/progress?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
  },
} as const