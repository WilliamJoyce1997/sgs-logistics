export function findUnits(keyword?:string): Array<{id:string;name:string;creditCode:string;registered:boolean;pro:string;city:string;county:string}>
export function registerUnit(creditCode:string,code:string): ReturnType<typeof findUnits>[number]
export const instituteProducts: Array<{id:number;productName:string;sampleSpeci:string;cate1:string;categoryId:number}>
export function productKey(name:unknown,spec:unknown):string
export function history(kind:'meter'|'quality'): Array<{key:string;no:string;date:string;summary:string}>
export function reuse(kind:'meter'|'quality',key:string): {
 fields:Record<string,unknown>;samples:Array<{standItemId?:number|string|null}>;tests:Array<{itemId:number|string;itemName?:string;methodShort?:string;limitText?:string}>;pricing:{total:number}|null;warning:string
}
export function reportList(): Array<{id:string;number:string;projectNo:string;kind:string;name:string;status:string;language:string;medium:string;issuedAt:string}>
export function downloadDemo(name:string,body:string):void
