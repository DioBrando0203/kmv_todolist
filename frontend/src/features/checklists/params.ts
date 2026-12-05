import { useParams } from 'react-router'

/** :checklistId of RT-05 and RT-06 as a positive integer; 0 when the URL is not valid. */
export function useChecklistId(): number {
  const { checklistId } = useParams()
  const id = Number(checklistId)
  return Number.isInteger(id) && id > 0 ? id : 0
}
