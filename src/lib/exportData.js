/**
 * @param {import('../hooks/useAppData').AppData} data
 */
export function exportAppData(data) {
  const payload = {
    exportedAt: new Date().toISOString(),
    version: 1,
    data,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `yunyun-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}
