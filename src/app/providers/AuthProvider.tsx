import { useEffect } from 'react'
import type {ReactNode} from 'react'
import { useQuery } from '@tanstack/react-query'
import { http } from '@/shared/api/http'
import { useAuthStore } from '@/entities/user'
import type { User } from '@/shared/types/domain'
import { endpoints } from '@/shared/api/endpoints'

export function AuthProvider({children}: {children: ReactNode} ) {
  const setUser = useAuthStore((s) => s.setUser)
  const setStatus = useAuthStore((s) => s.setStatus)

  const { data, isPending } = useQuery({
    queryKey: ['me'],
    queryFn: () => http<User>(endpoints.auth.me),
    retry: false,
    staleTime: Infinity,
  })

  useEffect(() => {
    if (isPending) return
    if (data) {
      setUser(data)
      setStatus('authenticated')
    } else {
      setUser(null)
      setStatus('guest')
    }
  }, [data, isPending, setUser, setStatus])

  //Прослушиваем 401 событие и сбрасываем в guest
  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null)
      setStatus('guest')
    }
    window.addEventListener('auth:unauthorized', onUnauthorized)
    return() => window.removeEventListener('auth:unauthorized', onUnauthorized)
  }, [setUser, setStatus])

  return <>{children}</>
}