import { computed, ref, watch } from 'vue'
import type { MallProduct } from '../data/catalog'

import {getQuote,type QuoteInput} from '../api/demo'
import {prefix} from '../../../shared/orders.js'
const STORAGE_KEY = prefix+'cart'

export type CartExtra = {
  label: string
  price: number
}

export type CartItem = {
  key: string
  productId: number
  name: string
  desc: string
  image: string
  category: string
  unit: string
  cycle: string
  price: number
  qty: number
  selected: boolean
  quoteInput?: QuoteInput
  extras: CartExtra[]
}

function clampQty(value: number) {
  if (!Number.isFinite(value)) return 1
  return Math.min(99, Math.max(1, Math.floor(value)))
}

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item) => item && typeof item.key === 'string' && typeof item.price === 'number')
      .map((item) => ({
        key: String(item.key),
        productId: Number(item.productId) || 0,
        name: String(item.name ?? ''),
        desc: String(item.desc ?? ''),
        image: String(item.image ?? ''),
        category: String(item.category ?? ''),
        unit: String(item.unit ?? '项'),
        cycle: String(item.cycle ?? ''),
        price: Number(item.price) || 0,
        qty: clampQty(Number(item.qty)),
        selected: item.selected !== false,
        quoteInput: item.quoteInput,
        extras: Array.isArray(item.extras)
          ? item.extras
              .filter((extra: { label?: unknown; price?: unknown }) => extra && typeof extra.label === 'string')
              .map((extra: { label: string; price: number }) => ({
                label: extra.label,
                price: Number(extra.price) || 0
              }))
          : []
      }))
  } catch {
    return []
  }
}

const items = ref<CartItem[]>(readCart())

watch(
  items,
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      // 本地存储不可用时仅保留会话内状态
    }
  },
  { deep: true }
)

export function useCart() {
  const count = computed(() => items.value.reduce((sum, item) => sum + item.qty, 0))
  const selectedItems = computed(() => items.value.filter((item) => item.selected))
  const selectedCount = computed(() => selectedItems.value.reduce((sum, item) => sum + item.qty, 0))
  const selectedLineCount = computed(() => selectedItems.value.length)
  const totalPrice = computed(() =>
    selectedItems.value.reduce((sum, item) => sum + item.price * item.qty, 0)
  )
  const allSelected = computed(
    () => items.value.length > 0 && items.value.every((item) => item.selected)
  )
  const isEmpty = computed(() => items.value.length === 0)

  function addItem(product: MallProduct, qty = 1, extras: CartExtra[] = [], priceOverride?: number, quoteInput?: QuoteInput) {
    const normalizedExtras = extras.filter((extra) => Number.isFinite(extra.price) && extra.price !== 0)
    const signature = normalizedExtras
      .map((extra) => `${extra.label}:${extra.price}`)
      .sort()
      .join('|')
    const key = `${product.id}::${signature}`
    const existing = items.value.find((item) => item.key === key)
    if (existing) {
      setQty(existing,existing.qty+qty)
      existing.selected = true
      return
    }
    items.value.push({
      key,
      productId: product.id,
      name: product.name,
      desc: product.desc,
      image: product.image,
      category: product.category,
      unit: product.unit,
      cycle: product.cycle,
      price: quoteInput ? getQuote(quoteInput).total/qty : priceOverride ?? product.price + normalizedExtras.reduce((sum, extra) => sum + extra.price, 0),
      quoteInput,
      qty: clampQty(qty),
      selected: true,
      extras: normalizedExtras
    })
  }

  function removeItem(key: string) {
    items.value = items.value.filter((item) => item.key !== key)
  }

  function setQty(item:CartItem, amount:number){
    item.qty=clampQty(amount)
    if(item.quoteInput) {
      try { item.price=getQuote({...item.quoteInput,quantity:item.qty}).total/item.qty }
      catch { /* 结算时展示需要重新选择的项目 */ }
    }
  }

  function updateQty(key: string, qty: number) {
    const item = items.value.find((entry) => entry.key === key)
    if (!item) return
    setQty(item,qty)
  }

  function toggleSelected(key: string) {
    const item = items.value.find((entry) => entry.key === key)
    if (!item) return
    item.selected = !item.selected
  }

  function setAllSelected(value: boolean) {
    items.value.forEach((item) => {
      item.selected = value
    })
  }

  function toggleSelectAll() {
    setAllSelected(!allSelected.value)
  }

  function removeSelected() {
    items.value = items.value.filter((item) => !item.selected)
  }

  function clear() {
    items.value = []
  }

  return {
    items,
    count,
    selectedItems,
    selectedCount,
    selectedLineCount,
    totalPrice,
    allSelected,
    isEmpty,
    addItem,
    removeItem,
    updateQty,
    toggleSelected,
    setAllSelected,
    toggleSelectAll,
    removeSelected,
    clear
  }
}
