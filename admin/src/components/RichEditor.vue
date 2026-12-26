<template>
  <div class="rich-editor rounded border" :style="{ height: `${height}px`, borderColor: 'var(--el-border-color)' }">
    <Toolbar
      :editor="editorRef"
      :default-config="toolbarConfig"
      mode="default"
      class="rich-editor-toolbar border-b"
      style="border-color: var(--el-border-color)"
    />
    <Editor
      v-model="valueHtml"
      :default-config="editorConfig"
      mode="default"
      class="rich-editor-body"
      @on-created="onCreated"
    />
  </div>
</template>

<script setup lang="ts">
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { fileApi } from '@/api/system'

const props = withDefaults(defineProps<{ modelValue?: string; height?: number; placeholder?: string }>(), {
  modelValue: '',
  height: 400,
  placeholder: '请输入正文内容'
})

const emit = defineEmits<{ (event: 'update:modelValue', value: string): void }>()

const editorRef = shallowRef()
const valueHtml = computed({
  get: () => props.modelValue || '',
  set: (value: string) => emit('update:modelValue', value)
})

const toolbarConfig = {
  excludeKeys: ['group-video', 'insertVideo', 'uploadVideo', 'fullScreen']
}

const editorConfig = {
  placeholder: props.placeholder,
  MENU_CONF: {
    uploadImage: {
      maxFileSize: 1000000,
      allowedFileTypes: ['image/*'],
      async customUpload(file: File, insertFn: (url: string, alt: string, href: string) => void) {
        const { url } = await fileApi.upload(file)
        insertFn(url, '', url)
      }
    }
  }
}

function onCreated(editor: unknown) {
  editorRef.value = editor
}

onBeforeUnmount(() => {
  editorRef.value?.destroy()
})
</script>

<style scoped>
.rich-editor {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.rich-editor-toolbar {
  flex-shrink: 0;
}

.rich-editor-body {
  flex: 1 1 0;
  min-height: 0;
  height: auto !important;
}
</style>
