<script setup lang="ts">
import { ref, computed } from 'vue'
import { CalendarCheck } from '@lucide/vue'

const props = defineProps<{
  defaultType?: 'send' | 'site'
}>()

const activeTab = ref<'全部' | '预约送检' | '预约现场'>(
  props.defaultType === 'send' ? '预约送检' : props.defaultType === 'site' ? '预约现场' : '全部'
)

const appointmentFilters: ('全部' | '预约送检' | '预约现场')[] = ['全部', '预约送检', '预约现场']

const appointments = [
  { type: '预约送检', time: '2026-11-08 09:00-10:00', subject: '乳制品、饮料', count: 8, status: '已预约' },
  { type: '预约现场', time: '2026-11-12 14:00-16:00', subject: '锅炉现场检验', count: 1, status: '已预约' },
  { type: '预约送检', time: '2026-11-15 10:00-11:00', subject: '纺织面料', count: 3, status: '已预约' },
  { type: '预约现场', time: '2026-10-28 09:00-11:00', subject: '电梯年度检验', count: 1, status: '已完成' },
  { type: '预约送检', time: '2026-10-20 14:00-15:00', subject: '食品添加剂', count: 5, status: '已完成' }
]

const visibleAppointments = computed(() =>
  activeTab.value === '全部' ? appointments : appointments.filter((item) => item.type === activeTab.value)
)

const formType = ref<'预约送检' | '预约现场'>('预约送检')
const formDate = ref('')
const formTimeSlot = ref('09:00-10:00')
</script>

<template>
  <section class="border border-[#E7E3DE] bg-white">
    <header class="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE9E4] px-4 py-3">
      <p class="flex items-center gap-2 font-serif text-[14px] font-bold text-brand">
        <span class="h-3.5 w-[3px] bg-brand" />我的预约
      </p>
      <div class="flex items-center gap-1">
        <button
          v-for="filter in appointmentFilters"
          :key="filter"
          class="rounded-[2px] border px-2.5 py-1 text-[10px] transition"
          :class="activeTab === filter ? 'border-brand bg-brand text-white' : 'border-[#E7E3DE] text-ink-soft hover:border-brand/40 hover:text-brand'"
          @click="activeTab = filter"
        >
          {{ filter }}
        </button>
      </div>
    </header>

    <!-- 快速预约表单 -->
    <div class="flex flex-wrap items-end gap-3 border-b border-[#EDE9E4] bg-[#FAFAF8] p-4">
      <label class="block">
        <span class="mb-1 block text-[10px] text-ink-faint">预约类型</span>
        <select v-model="formType" class="h-9 w-36 border border-[#E7E3DE] bg-white px-2 text-[11px] outline-none focus:border-brand/50">
          <option>预约送检</option><option>预约现场</option>
        </select>
      </label>
      <label class="block">
        <span class="mb-1 block text-[10px] text-ink-faint">预约日期</span>
        <input v-model="formDate" type="date" class="h-9 w-40 border border-[#E7E3DE] bg-white px-2 text-[11px] outline-none focus:border-brand/50" />
      </label>
      <label class="block">
        <span class="mb-1 block text-[10px] text-ink-faint">时间段</span>
        <select v-model="formTimeSlot" class="h-9 w-36 border border-[#E7E3DE] bg-white px-2 text-[11px] outline-none focus:border-brand/50">
          <option>09:00-10:00</option><option>10:00-11:00</option><option>11:00-12:00</option>
          <option>14:00-15:00</option><option>15:00-16:00</option><option>16:00-17:00</option>
        </select>
      </label>
      <button class="flex h-9 items-center gap-1.5 bg-brand px-5 text-[11.5px] font-medium text-white transition hover:bg-brand-dark">
        <CalendarCheck :size="13" />立即预约
      </button>
    </div>

    <!-- 已有预约列表 -->
    <div
      v-for="item in visibleAppointments"
      :key="item.time + item.subject"
      class="flex flex-wrap items-center gap-3 border-b border-[#F0EDE9] px-4 py-3.5 last:border-b-0"
    >
      <span
        class="shrink-0 border px-1.5 py-0.5 text-[9.5px]"
        :class="item.type === '预约现场' ? 'border-gold/60 bg-[#FBF3E2] text-[#8B6A32]' : 'border-brand/30 bg-brand-soft/40 text-brand'"
      >
        {{ item.type === '预约现场' ? '现场' : '送检' }}
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-[11.5px] text-ink">
          <span class="font-serif">{{ item.time }}</span>
          <span class="ml-2 text-ink-soft">{{ item.subject }} × {{ item.count }}</span>
        </p>
      </div>
      <span
        class="shrink-0 border px-1.5 py-0.5 text-[9.5px]"
        :class="item.status === '已完成' ? 'border-green-600/40 bg-green-50 text-green-700' : 'border-brand/30 bg-brand-soft/40 text-brand'"
      >
        {{ item.status }}
      </span>
    </div>
    <p v-if="!visibleAppointments.length" class="px-4 py-8 text-center text-[11px] text-ink-faint">暂无该类型的预约记录</p>

    <footer class="flex flex-wrap items-center gap-3 border-t border-[#EDE9E4] px-4 py-3 text-[10.5px]">
      <CalendarCheck :size="12" class="text-brand" />
      <span class="text-ink-soft">预约规则：</span>
      <span>预约后请按时到场，如需变更请在预约日期前 1 个工作日 17:00 前取消。</span>
      <span class="ml-auto text-ink-faint">爽约 3 次将影响后续预约资格</span>
    </footer>
  </section>
</template>
