import { Navigate } from 'react-router-dom'
import { paths } from '../routes/paths'

export function PannelPage() {
  return <Navigate to={paths.ads} replace />
}