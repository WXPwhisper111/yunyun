import { isCloudEnabled, supabase, USER_ID } from './supabase'

const SYNC_META_KEY = 'yunyun_sync_meta'

export function getSyncMeta() {
  try {
    return JSON.parse(localStorage.getItem(SYNC_META_KEY) || '{}')
  } catch {
    return {}
  }
}

export function setSyncMeta(meta) {
  localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta))
}

/** Read one cloud revision. Network and SQL errors must remain distinguishable from an empty row. */
export async function pullFromCloud() {
  if (!isCloudEnabled || !supabase) throw new Error('Cloud sync is not configured')
  const { data, error } = await supabase
    .from('app_state')
    .select('payload, revision')
    .eq('id', USER_ID)
    .maybeSingle()
  if (error) throw error
  return { payload: data?.payload || {}, revision: data?.revision ?? null }
}

/** Compare-and-swap write. A stale revision returns the latest cloud copy. */
export async function pushToCloud(payload, expectedRevision) {
  if (!isCloudEnabled || !supabase) throw new Error('Cloud sync is not configured')

  if (expectedRevision == null) {
    const { data, error } = await supabase
      .from('app_state')
      .insert({ id: USER_ID, payload, revision: 1, updated_at: new Date().toISOString() })
      .select('revision')
      .maybeSingle()
    if (data && !error) return { ok: true, revision: data.revision }
    const latest = await pullFromCloud()
    if (latest.revision != null) return { ok: false, remote: latest }
    throw error || new Error('Cloud insert returned no row')
  }

  const { data, error } = await supabase
    .from('app_state')
    .update({ payload, revision: Number(expectedRevision) + 1, updated_at: new Date().toISOString() })
    .eq('id', USER_ID)
    .eq('revision', expectedRevision)
    .select('revision')
    .maybeSingle()
  if (error) throw error
  if (data) return { ok: true, revision: data.revision }
  return { ok: false, remote: await pullFromCloud() }
}
