import { useQuery } from '@tanstack/react-query'
import { getClubSquads } from '../services/get-club-squads.service'

export const useClubSquads = (clubId: string) =>
  useQuery({ queryKey: ['matches', 'club-squads', clubId], queryFn: () => getClubSquads({ data: { clubId } }) })