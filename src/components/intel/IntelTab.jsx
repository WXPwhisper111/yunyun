import { useState } from 'react'
import { GiPanel } from '../intel/GiPanel'
import CustomFoodsPanel from '../intel/CustomFoodsPanel'
import StashGrid, { SwapList } from '../tools/StashGrid'
import CanteenSheet, { CanteenEntry } from '../tools/CanteenSheet'

export default function IntelTab({ shiftIdx, customFoods, onAddFood, onRemoveFood }) {
  const [canteenOpen, setCanteenOpen] = useState(false)

  return (
    <>
      <h1 className="mb-4 text-lg font-bold text-ink">情报</h1>
      <GiPanel />
      <CanteenEntry onOpen={() => setCanteenOpen(true)} />
      <CustomFoodsPanel
        foods={customFoods}
        onAdd={onAddFood}
        onRemove={onRemoveFood}
      />
      <StashGrid />
      <SwapList />
      <CanteenSheet
        open={canteenOpen}
        onClose={() => setCanteenOpen(false)}
        shiftIdx={shiftIdx}
        customFoods={customFoods}
      />
    </>
  )
}
