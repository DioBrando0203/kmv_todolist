export function queryDisplayState<T>(
  data: T | undefined,
  error: unknown,
  isPending: boolean,
  isFetching: boolean,
  keepPrevious: boolean,
) {
  if (error) return { error, data: undefined }
  if (isPending || (isFetching && (!keepPrevious || data === undefined))) return undefined
  return { data }
}
