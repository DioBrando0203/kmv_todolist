import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { queryDisplayState } from '../src/api/queryState.ts'

test('shows cached data only when the current query permits it', () => {
  const data = { jobs: ['example'] }
  assert.deepEqual(queryDisplayState(data, null, false, true, true), { data })
  assert.equal(queryDisplayState(data, null, false, true, false), undefined)
  assert.equal(queryDisplayState(undefined, null, true, true, true), undefined)
})

test('does not hide a failed refresh behind cached data', () => {
  const error = new Error('access denied')
  assert.deepEqual(queryDisplayState({ jobs: [] }, error, false, false, true), {
    error, data: undefined,
  })
})
