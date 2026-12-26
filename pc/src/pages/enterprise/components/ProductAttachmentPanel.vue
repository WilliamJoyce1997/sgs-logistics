<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Download, RefreshCw, Trash2, Upload } from '@lucide/vue'
import {
  enterpriseProductAttachmentApi,
  type ProductAttachment
} from '../../../api/enterprise'

const props = defineProps<{
  productId: number | string
  canUpload: boolean
  canRemove: boolean
}>()

const emit = defineEmits<{
  (e: 'changed'): void
}>()

const TYPE_LABELS: Record<string, string> = {
  image: '产品图片',
  manual: '说明书',
  certificate: '认证证书',
  other: '其他'
}

const list = ref<ProductAttachment[]>([])
const loading = ref(false)
const uploading = ref(false)
const error = ref('')
const notice = ref('')
const fileType = ref('image')
const fileInput = ref<HTMLInputElement | null>(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    list.value = await enterpriseProductAttachmentApi.list(props.productId)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载附件失败'
  } finally {
    loading.value = false
  }
}

function pickFile() {
  fileInput.value?.click()
}

async function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  uploading.value = true
  error.value = ''
  try {
    await enterpriseProductAttachmentApi.upload(props.productId, file, fileType.value)
    notice.value = '附件已上传'
    await load()
    emit('changed')
  } catch (err) {
    error.value = err instanceof Error ? err.message : '上传失败'
  } finally {
    uploading.value = false
  }
}

async function download(attachment: ProductAttachment) {
  try {
    await enterpriseProductAttachmentApi.download(
      props.productId,
      attachment.id,
      attachment.originalName || attachment.fileName || 'attachment'
    )
  } catch (err) {
    error.value = err instanceof Error ? err.message : '下载失败'
  }
}

async function remove(attachment: ProductAttachment) {
  if (!window.confirm(`确定删除附件「${attachment.originalName || attachment.fileName || ''}」？`)) return
  try {
    await enterpriseProductAttachmentApi.remove(props.productId, attachment.id)
    notice.value = '附件已删除'
    await load()
    emit('changed')
  } catch (err) {
    error.value = err instanceof Error ? err.message : '删除失败'
  }
}

function formatSize(size: number | null) {
  if (!size && size !== 0) return '—'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(2)} MB`
}

function typeLabel(type: string) {
  return TYPE_LABELS[type] || type
}

onMounted(load)
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div class="flex items-end gap-2">
        <label class="flex flex-col gap-1">
          <span class="text-[9.5px] text-ink-faint">附件类型</span>
          <select
            v-model="fileType"
            class="w-[130px] rounded-[3px] border border-brand-line bg-white px-2 py-1.5 text-[11px] outline-none focus:border-brand"
          >
            <option value="image">产品图片</option>
            <option value="manual">说明书</option>
            <option value="certificate">认证证书</option>
            <option value="other">其他</option>
          </select>
        </label>
        <button
          v-if="canUpload"
          class="flex items-center gap-1 rounded-[3px] bg-brand px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-50"
          :disabled="uploading"
          @click="pickFile"
        >
          <Upload :size="12" />{{ uploading ? '上传中…' : '上传附件' }}
        </button>
        <input
          ref="fileInput"
          type="file"
          class="hidden"
          accept=".jpg,.jpeg,.png,.webp,.gif,.bmp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip"
          @change="onFileChange"
        />
      </div>
      <button
        class="flex items-center gap-1 rounded-[3px] border border-brand-line px-3 py-1.5 text-[11px] text-ink-soft hover:border-brand hover:text-brand"
        @click="load"
      >
        <RefreshCw :size="12" />刷新
      </button>
    </div>

    <p v-if="error" class="rounded-[3px] border border-brand/30 bg-brand-soft px-3 py-2 text-[10.5px] text-brand">{{ error }}</p>
    <p v-if="notice" class="rounded-[3px] border border-gold/40 bg-[#FBF7F0] px-3 py-2 text-[10.5px] text-[#8A6A3B]">{{ notice }}</p>

    <div class="overflow-hidden rounded-[3px] border border-brand-line">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr class="border-b border-brand-line bg-[#FAF8F6] text-[10px] uppercase tracking-wider text-ink-faint">
              <th class="px-3 py-2.5 font-medium">文件名</th>
              <th class="px-3 py-2.5 font-medium">类型</th>
              <th class="px-3 py-2.5 font-medium">大小</th>
              <th class="px-3 py-2.5 font-medium">上传人</th>
              <th class="px-3 py-2.5 font-medium">上传时间</th>
              <th class="px-3 py-2.5 text-right font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="6" class="px-4 py-8 text-center text-[11px] text-ink-faint">正在加载附件…</td>
            </tr>
            <tr v-else-if="!list.length">
              <td colspan="6" class="px-4 py-8 text-center text-[11px] text-ink-faint">
                暂无附件，可上传产品图片、说明书或认证证书
              </td>
            </tr>
            <tr
              v-for="attachment in list"
              v-else
              :key="attachment.id"
              class="border-b border-[#F1EDE8] text-[11.5px] transition hover:bg-[#FCFAF8]"
            >
              <td class="max-w-[260px] truncate px-3 py-2.5 text-ink">
                {{ attachment.originalName || attachment.fileName || '未命名文件' }}
              </td>
              <td class="px-3 py-2.5">
                <span class="rounded-[2px] border border-brand-line bg-brand-soft/60 px-1.5 py-[1px] text-[9.5px] text-brand">
                  {{ typeLabel(attachment.fileType) }}
                </span>
              </td>
              <td class="px-3 py-2.5 text-ink-soft">{{ formatSize(attachment.fileSize) }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ attachment.createBy || '—' }}</td>
              <td class="px-3 py-2.5 text-ink-soft">{{ attachment.createTime || '—' }}</td>
              <td class="px-3 py-2.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="下载"
                    @click="download(attachment)"
                  >
                    <Download :size="13" />
                  </button>
                  <button
                    v-if="canRemove"
                    class="rounded-[2px] p-1 text-ink-faint hover:bg-brand-soft hover:text-brand"
                    title="删除"
                    @click="remove(attachment)"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
