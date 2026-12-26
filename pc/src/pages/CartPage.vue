<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, CircleCheck, CreditCard, FileText, Minus, Plus, ShieldCheck, ShoppingCart } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import PageHero from '../components/PageHero.vue'
import CtaBand from '../components/CtaBand.vue'
import BaseModal from '../components/quote/BaseModal.vue'
import {getQuote,readDemo,saveDemo,commissionRoute,type QuoteInput} from '../api/demo'
import { useCart } from '../composables/useCart'

const {
  items,
  selectedCount,
  selectedLineCount,
  totalPrice,
  allSelected,
  isEmpty,
  removeItem,
  updateQty,
  toggleSelected,
  toggleSelectAll,
  removeSelected
} = useCart()

function formatMoney(value: number) {
  return `¥${value.toLocaleString('zh-CN')}`
}

interface CheckoutForm {
  company: string
  contact: string
  phone: string
  email: string
  invoice: string
  remark: string
}

const checkoutOpen = ref(false)
const checkoutDone = ref(false)
const checkoutError = ref('')
const orderNo = ref('')
const completedLines=ref<{name:string;input:QuoteInput;quote:ReturnType<typeof getQuote>}[]>([])
const checkoutSnapshot = ref({ lines: 0, count: 0, amount: 0 })
const checkoutForm = ref<CheckoutForm>({
  company: '',
  contact: '',
  phone: '',
  email: '',
  invoice: '增值税普通发票',
  remark: ''
})

function openCheckout() {
  if (selectedCount.value === 0) return
  checkoutSnapshot.value = {
    lines: selectedLineCount.value,
    count: selectedCount.value,
    amount: totalPrice.value
  }
  checkoutForm.value = {
    company: '',
    contact: '',
    phone: '',
    email: '',
    invoice: '增值税普通发票',
    remark: ''
  }
  checkoutError.value = ''
  checkoutDone.value = false
  orderNo.value = ''
  checkoutOpen.value = true
}

function submitCheckout() {
  const form = checkoutForm.value
  if (!form.company.trim()) {
    checkoutError.value = '请填写单位名称'
    return
  }
  if (!form.contact.trim()) {
    checkoutError.value = '请填写联系人'
    return
  }
  if (!/^1\d{10}$/.test(form.phone.trim())) {
    checkoutError.value = '请填写正确的 11 位手机号'
    return
  }
  const email = form.email.trim()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    checkoutError.value = '请输入正确的邮箱地址'
    return
  }
  checkoutError.value = ''
  try {
    const lines=items.value.filter(x=>x.selected).map(item=>{
      if(!item.quoteInput)throw Error('旧购物车记录缺少报价，请重新选择检测项目')
      const input={...item.quoteInput,quantity:item.qty}
      const quote=getQuote(input)
      return {productId:item.productId,name:item.name,input,quote}
    })
    if(!lines.length)throw Error('请先选择商品')
    const amount=Math.round(lines.reduce((sum,l)=>sum+l.quote.total,0)*100)/100
    if(amount!==Math.round(checkoutSnapshot.value.amount*100)/100){
      checkoutSnapshot.value.amount=amount
      checkoutError.value='演示报价已更新，请核对金额并再次提交'
      return
    }
    orderNo.value='DEMO-'+Date.now()
    completedLines.value=lines
    const orders=readDemo('commerceOrders',[])
    saveDemo('commerceOrders',[{orderNo:orderNo.value,createdAt:new Date().toISOString(),amount,lines},...orders])
  } catch(e) {
    checkoutError.value=(e as Error).message
    return
  }
  checkoutDone.value = true
  removeSelected()
}
</script>

<template>
  <div>
    <PageHero
      kicker="SHOPPING CART"
      title="购物车"
      desc="核对已选检测服务、数量与金额，复核所选项目与报告费用，生成演示订单。"
      :crumbs="[{ label: '首页', href: '/' }, { label: '检测超市', href: '/mall' }, { label: '购物车' }]"
      :actions="[{ label: '继续选购', href: '/mall' }]"
    />

    <section class="bg-white py-12 lg:py-16">
      <div class="site-container">
        <!-- 空购物车 -->
        <div v-if="isEmpty" class="mx-auto max-w-xl rounded-card border border-dashed border-brand-line py-16 text-center">
          <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand">
            <ShoppingCart :size="28" />
          </span>
          <h1 class="mt-5 font-serif text-[22px] font-bold text-ink">购物车还是空的</h1>
          <p class="mx-auto mt-2 max-w-md text-[11.5px] leading-6 text-ink-soft">
            从检测超市选择标准化服务加入购物车，也可以提交定制需求，由我院顾问为您匹配检测方案。
          </p>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <AppLink href="/mall" class="inline-flex items-center gap-1.5 bg-brand px-5 py-2.5 text-[12px] font-semibold text-white transition hover:bg-brand-dark">
              去检测超市 <ArrowRight :size="14" />
            </AppLink>
            <AppLink href="/quote" class="inline-flex items-center gap-1.5 border border-brand-line px-5 py-2.5 text-[12px] text-ink-soft transition hover:border-brand hover:text-brand">
              提交定制需求
            </AppLink>
          </div>
        </div>

        <!-- 购物车内容 -->
        <div v-else>
          <div class="flex flex-wrap items-end justify-between gap-3 border-b border-brand-line/70 pb-5">
            <div>
              <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />YOUR CART</p>
              <h1 class="mt-2 font-serif text-[26px] font-bold text-ink">已选服务</h1>
            </div>
            <p class="text-[11px] text-ink-faint">共 {{ items.length }} 项服务，已选 {{ selectedCount }} 份</p>
          </div>

          <div class="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div class="min-w-0">
              <div class="rounded-card border border-brand-line bg-white">
                <header class="hidden items-center border-b border-brand-line/60 bg-[#FAFAF8] px-4 py-3 text-[10.5px] text-ink-faint md:grid md:grid-cols-[28px_minmax(0,1fr)_96px_128px_100px_48px] md:gap-3">
                  <input
                    type="checkbox"
                    :checked="allSelected"
                    class="h-3.5 w-3.5 accent-[#8A1C24]"
                    aria-label="全选购物车服务"
                    @change="toggleSelectAll"
                  />
                  <span>服务项目</span>
                  <span class="text-right">单价</span>
                  <span class="text-center">数量</span>
                  <span class="text-right">小计</span>
                  <span class="text-center">操作</span>
                </header>

                <div
                  v-for="item in items"
                  :key="item.key"
                  class="grid grid-cols-1 gap-3 border-b border-brand-line/60 p-4 last:border-b-0 md:grid-cols-[28px_minmax(0,1fr)_96px_128px_100px_48px] md:items-center md:gap-3"
                >
                  <div class="flex items-center justify-between md:block">
                    <input
                      type="checkbox"
                      :checked="item.selected"
                      class="h-3.5 w-3.5 accent-[#8A1C24]"
                      :aria-label="`选择 ${item.name}`"
                      @change="toggleSelected(item.key)"
                    />
                    <button class="text-[10px] text-ink-faint transition hover:text-brand md:hidden" @click="removeItem(item.key)">删除</button>
                  </div>

                  <div class="flex min-w-0 gap-3">
                    <AppLink :href="`/product/${item.productId}`" class="h-16 w-20 shrink-0 overflow-hidden rounded-[3px] bg-brand-mist">
                      <img :src="item.image" :alt="item.name" loading="lazy" class="h-full w-full object-cover" />
                    </AppLink>
                    <div class="min-w-0">
                      <AppLink :href="`/product/${item.productId}`" class="line-clamp-1 text-[12.5px] font-medium text-ink transition hover:text-brand">{{ item.name }}</AppLink>
                      <p class="mt-1 text-[9.5px] text-ink-faint">{{ item.category }} · {{ item.cycle }}</p>
                      <div v-if="item.extras.length" class="mt-1.5 flex flex-wrap gap-1">
                        <span
                          v-for="extra in item.extras"
                          :key="extra.label"
                          class="rounded-[2px] bg-brand-soft px-1.5 py-0.5 text-[8.5px] text-brand/80"
                        >
                          + {{ extra.label }} ¥{{ extra.price }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center justify-between md:block md:text-right">
                    <span class="text-[10px] text-ink-faint md:hidden">单价</span>
                    <p class="text-[11.5px] text-ink">{{ formatMoney(item.price) }}<span class="text-[9px] text-ink-faint"> /{{ item.unit }}</span></p>
                  </div>

                  <div class="flex items-center justify-between md:justify-center">
                    <span class="text-[10px] text-ink-faint md:hidden">数量</span>
                    <div class="flex items-center border border-brand-line">
                      <button
                        class="flex h-7 w-7 items-center justify-center text-ink-soft transition hover:text-brand disabled:text-ink-faint"
                        :disabled="item.qty <= 1"
                        :aria-label="`减少 ${item.name} 数量`"
                        @click="updateQty(item.key, item.qty - 1)"
                      >
                        <Minus :size="12" />
                      </button>
                      <span class="w-10 text-center text-[11.5px] font-medium text-ink">{{ item.qty }}</span>
                      <button
                        class="flex h-7 w-7 items-center justify-center text-ink-soft transition hover:text-brand"
                        :aria-label="`增加 ${item.name} 数量`"
                        @click="updateQty(item.key, item.qty + 1)"
                      >
                        <Plus :size="12" />
                      </button>
                    </div>
                  </div>

                  <div class="flex items-center justify-between md:block md:text-right">
                    <span class="text-[10px] text-ink-faint md:hidden">小计</span>
                    <p class="font-serif text-[13px] font-bold text-brand">{{ formatMoney(item.price * item.qty) }}</p>
                  </div>

                  <div class="hidden text-center md:block">
                    <button class="text-[10px] text-ink-faint transition hover:text-brand" @click="removeItem(item.key)">删除</button>
                  </div>
                </div>
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px]">
                <AppLink href="/mall" class="flex items-center gap-1 text-ink-soft transition hover:text-brand">
                  <ArrowRight :size="12" class="rotate-180" />继续选购
                </AppLink>
                <button class="text-ink-faint transition hover:text-brand" @click="removeSelected">删除选中</button>
              </div>
            </div>

            <aside class="lg:sticky lg:top-[100px]">
              <div class="rounded-card border border-brand-line bg-white p-5">
                <p class="font-serif text-[16px] font-bold text-ink">订单摘要</p>
                <div class="mt-4 space-y-2.5 border-b border-brand-line/60 pb-4 text-[11.5px]">
                  <div class="flex items-center justify-between">
                    <span class="text-ink-soft">已选服务</span>
                    <span class="text-ink">{{ selectedLineCount }} 项 / {{ selectedCount }} 份</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-ink-soft">服务金额</span>
                    <span class="text-ink">{{ formatMoney(totalPrice) }}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-ink-soft">优惠</span>
                    <span class="text-green-700">由顾问结算确认</span>
                  </div>
                </div>
                <div class="mt-4 flex items-baseline justify-between">
                  <span class="text-[12px] text-ink-soft">应付金额</span>
                  <span class="font-serif text-[26px] font-bold text-brand">{{ formatMoney(totalPrice) }}</span>
                </div>
                <button
                  class="mt-4 flex w-full items-center justify-center gap-2 bg-brand py-3 text-[13px] font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
                  :disabled="selectedCount === 0"
                  @click="openCheckout"
                >
                  去结算 <ArrowRight :size="14" />
                </button>
                <p class="mt-3 text-[9.5px] leading-5 text-ink-faint">
                  演示订单仅保存在当前浏览器。请填写虚构联系资料。
                </p>
                <div class="mt-4 grid grid-cols-1 gap-2 border-t border-brand-line/60 pt-4 text-[10px] text-ink-soft">
                  <p class="flex items-center gap-1.5"><ShieldCheck :size="12" class="text-brand" />CMA / CNAS / CAL 资质保障</p>
                  <p class="flex items-center gap-1.5"><FileText :size="12" class="text-brand" />电子报告与证书在线查询</p>
                  <p class="flex items-center gap-1.5"><CreditCard :size="12" class="text-brand" />支持对公转账与在线支付</p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>

    <CtaBand
      title="没有找到合适的标准化服务？"
      desc="提交产品信息与目标市场，我院顾问将为您定制检测项目、周期与报价方案。"
      primary-label="提交定制需求"
      secondary-label="返回检测超市"
      secondary-href="/mall"
    />

    <!-- 提交订单 -->
    <BaseModal v-model:open="checkoutOpen" :title="checkoutDone ? '演示订单已生成' : '提交订单'" width="md" :close-on-overlay="false">
      <template v-if="checkoutDone">
        <div class="flex items-start gap-3 border border-green-600/30 bg-green-50 px-4 py-4">
          <CircleCheck :size="20" class="mt-0.5 shrink-0 text-green-700" />
          <div>
            <p class="text-[12.5px] font-medium text-green-700">演示订单已生成</p>
            <p class="mt-1 text-[10.5px] leading-5 text-green-700/90">
              订单号：{{ orderNo }} · 共 {{ checkoutSnapshot.count }} 份服务，应付 {{ formatMoney(checkoutSnapshot.amount) }}。
            </p>
            <AppLink v-for="(line,index) in completedLines" :key="index" :href="commissionRoute(line.input.businessType)"
              class="mt-2 block text-brand" @click="saveDemo('quoteHandoff',{input:line.input,result:line.quote,orderNo})">办理 {{line.name}} 的委托</AppLink>

            <p class="mt-1 text-[10.5px] leading-5 text-green-700/90">
              我院业务顾问将在 1 个工作日内与您联系，确认样品要求、检测周期与费用。
            </p>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="mb-4 flex items-center justify-between border border-brand-line/60 bg-brand-soft/40 px-4 py-3">
          <div>
            <p class="text-[12px] font-medium text-ink">订单金额</p>
            <p class="mt-1 text-[10px] text-ink-faint">含 {{ checkoutSnapshot.lines }} 项服务，共 {{ checkoutSnapshot.count }} 份</p>
          </div>
          <p class="font-serif text-[20px] font-bold text-brand">{{ formatMoney(checkoutSnapshot.amount) }}</p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <p v-if="checkoutError" class="sm:col-span-2 border border-[#F5C6C6] bg-[#FDF3F3] px-3 py-2 text-[10.5px] text-[#C0362C]">{{ checkoutError }}</p>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>单位名称</span>
            <input v-model="checkoutForm.company" type="text" placeholder="请输入单位名称" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>联系人</span>
            <input v-model="checkoutForm.contact" type="text" placeholder="请输入联系人姓名" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 flex items-center gap-1 text-[11px] text-ink"><span class="text-brand">*</span>手机号</span>
            <input v-model="checkoutForm.phone" type="tel" maxlength="11" placeholder="11 位手机号" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 text-[11px] text-ink">邮箱</span>
            <input v-model="checkoutForm.email" type="email" placeholder="演示邮箱（选填）" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
          <label class="block">
            <span class="mb-1.5 text-[11px] text-ink">发票类型</span>
            <select v-model="checkoutForm.invoice" class="h-9 w-full border border-brand-line bg-white px-2 text-[11.5px] text-ink outline-none focus:border-brand/50">
              <option>不开发票</option>
              <option>增值税普通发票</option>
              <option>增值税专用发票</option>
            </select>
          </label>
          <label class="block">
            <span class="mb-1.5 text-[11px] text-ink">备注</span>
            <input v-model="checkoutForm.remark" type="text" placeholder="如样品数量、期望周期（选填）" class="h-9 w-full border border-brand-line px-3 text-[11.5px] outline-none focus:border-brand/50" />
          </label>
        </div>
      </template>

      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <button type="button" class="border border-brand-line bg-white px-4 py-1.5 text-[11.5px] text-ink-soft transition hover:border-brand/40 hover:text-brand" @click="checkoutOpen = false">
            {{ checkoutDone ? '关闭' : '取消' }}
          </button>
          <AppLink v-if="checkoutDone" href="/mall" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark">继续选购</AppLink>
          <button v-else type="button" class="bg-brand px-5 py-1.5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark" @click="submitCheckout">提交订单</button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
