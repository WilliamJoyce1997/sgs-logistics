import {priceQuote, readDemo, saveDemo, onDemoChange} from '../../../shared/demo.js'
export {readDemo,saveDemo,onDemoChange}
export type ReportOptions = { language: string; medium: string; copies: number; delivery: string }
export type QuoteInput = {businessType: string; productId?: number; packageId?: string; itemIds: string[]; quantity: number; report: ReportOptions}
export type Quote = ReturnType<typeof priceQuote>
export const getQuote = (input: QuoteInput): Quote => priceQuote(input)


export type QuoteHandoff = {input:QuoteInput;result:Quote;orderNo?:string}
export function loadHandoff(kind:'meter'|'quality'){
  const saved=readDemo('quoteHandoff',null) as QuoteHandoff|null
  return saved && (saved.input.businessType===kind || kind==='quality'&&saved.input.businessType==='medicine') ? saved : null
}
export function commissionRoute(kind:string){
  return kind==='special'?'/enterprise/special':kind==='meter'?'/enterprise/report/meter':'/enterprise/report/quality'
}
