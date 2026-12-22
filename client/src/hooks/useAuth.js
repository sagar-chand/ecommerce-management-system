import { useContext } from 'react'
import { AuthContext } from '../contexts/AuthContextDefinition'

export default function useAuth() {
  return useContext(AuthContext)
}
