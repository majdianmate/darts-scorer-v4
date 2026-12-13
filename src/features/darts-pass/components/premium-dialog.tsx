import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { Modal } from './modal'

/** A prémium megvásárlásának megerősítése: mennyibe kerül, mennyit ad vissza, mennyid marad. */
export function PremiumDialog({ name, price, back, balance, busy, onBuy, onClose }: { name: string; price: number; back: number; balance: number; busy: boolean; onBuy: () => void; onClose: () => void }) {
  const enough = balance >= price
  return (
    <Modal title={`${name} premium`} onClose={onClose}>
      <ul className="space-y-1.5 text-sm font-semibold">
        <li>Unlocks the premium reward on every level, including the Mythic ones.</li>
        <li>Your earlier levels pay out right away.</li>
        <li className="inline-flex items-center gap-1">Premium Wolfram rewards give back <WolframIcon className="size-4" /> <b>{back.toLocaleString('en-US')}</b> of the price.</li>
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-[11px] font-black uppercase">
        <div className="border-2 border-[#0B1220] p-2">
          <p className="text-muted-foreground">Price</p>
          <p className="inline-flex items-center gap-1 text-lg"><WolframIcon className="size-5" /> {price.toLocaleString('en-US')}</p>
        </div>
        <div className="border-2 border-[#0B1220] p-2">
          <p className="text-muted-foreground">Your balance</p>
          <p className="inline-flex items-center gap-1 text-lg"><WolframIcon className="size-5" /> {balance.toLocaleString('en-US')}</p>
        </div>
      </div>
      {!enough && <p className="mt-3 text-sm font-bold text-red-600">You need {(price - balance).toLocaleString('en-US')} more Wolfram.</p>}
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="mt-box-sm mt-press bg-card px-4 py-2 text-xs font-black uppercase">Not now</button>
        <button type="button" disabled={!enough || busy} onClick={onBuy} className="mt-box-sm mt-press dp-btn-premium px-4 py-2 text-xs font-black uppercase disabled:opacity-50">
          Unlock premium
        </button>
      </div>
    </Modal>
  )
}