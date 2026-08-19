import { useState } from 'react'
import StashGrid, { SwapList } from './StashGrid'
import CanteenSheet, { CanteenEntry } from './CanteenSheet'

export default function ToolsTab({ shiftIdx }) {
  const [canteenOpen, setCanteenOpen] = useState(false)

  return (
    <>
      <h1 className="mb-4 text-lg font-bold text-ink">备粮与食堂</h1>
      <StashGrid />
      <CanteenEntry onOpen={() => setCanteenOpen(true)} />
      <SwapList />
      <CanteenSheet
        open={canteenOpen}
        onClose={() => setCanteenOpen(false)}
        shiftIdx={shiftIdx}
      />
    </>
  )
}
