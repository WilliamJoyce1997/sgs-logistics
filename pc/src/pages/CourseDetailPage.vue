<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowRight, Award, BookOpen, CheckCircle2, Clock3, Lock, MonitorPlay, Play, UserRound } from '@lucide/vue'
import AppLink from '../components/AppLink.vue'
import CoursePlayer from '../components/CoursePlayer.vue'
import PageHero from '../components/PageHero.vue'
import { contentApi } from '../api/content'
import type { ApiCourse, ApiLesson, ApiLessonPlay } from '../api/content'
import { allCourses } from '../data/catalog'
import type { CourseItem } from '../data/catalog'
import courseTraining from '../assets/img/c-training.jpg'

const route = useRoute()
const courseId = computed(() => Number(route.params.id))
const apiCourse = ref<ApiCourse | null>(null)
const authRequired = ref(false)
const enrolled = ref(false)
const selectedLessonId = ref<number | null>(null)
const playInfo = ref<ApiLessonPlay | null>(null)
const playLoading = ref(false)
const playerPanel = ref<HTMLElement | null>(null)

function plainText(html?: string | null) {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

function mapCourse(row: ApiCourse): CourseItem {
  return {
    id: row.id,
    title: row.title || '',
    sub: row.subTitle || row.categoryName || '我院培训中心',
    tag: row.categoryName || '体系标准',
    duration: row.durationMinutes ? `${row.durationMinutes} 分钟` : '45 分钟',
    image: row.cover || courseTraining,
    level: row.levelLabel || '基础',
    format: row.formatLabel || '在线课程',
    desc:
      plainText(row.intro) ||
      '课程围绕核心概念、标准要求与实务案例展开，帮助学员快速建立知识框架并应用于实际工作。'
  }
}

/** 接口详情优先，未命中或失败时回退静态索引 */
const course = computed<CourseItem | null>(() => {
  if (apiCourse.value) return mapCourse(apiCourse.value)
  const fallback: CourseItem | undefined = allCourses[courseId.value]
  return fallback ?? null
})

function lessonDuration(seconds: number) {
  return `${Math.max(1, Math.round(seconds / 60))} 分钟`
}

interface LessonGroup {
  id: number
  title: string
  lessons: ApiLesson[]
}

const lessonGroups = computed<LessonGroup[]>(() => {
  const detail = apiCourse.value
  if (!detail) return []
  const chapters = (detail.chapters || []).filter((chapter) => (chapter.lessons || []).length > 0)
  if (chapters.length) {
    return chapters.map((chapter) => ({
      id: chapter.id,
      title: chapter.chapterTitle || '课程章节',
      lessons: chapter.lessons || []
    }))
  }
  const lessons = detail.lessons || []
  return lessons.length ? [{ id: 0, title: '课程内容', lessons }] : []
})

const lessonList = computed(() => lessonGroups.value.flatMap((group) => group.lessons))
const selectedLesson = computed(() => lessonList.value.find((lesson) => lesson.id === selectedLessonId.value) || null)
const hasPlaySource = computed(
  () => !!playInfo.value && !playInfo.value.locked && !!(playInfo.value.playUrl || playInfo.value.embedUrl)
)

function lessonLocked(lesson: ApiLesson) {
  return !!apiCourse.value && apiCourse.value.isFree !== '1' && lesson.freePreview !== '1'
}

async function selectLesson(lesson: ApiLesson) {
  selectedLessonId.value = lesson.id
  playInfo.value = null
  playLoading.value = true
  try {
    playInfo.value = await contentApi.lessonPlay(lesson.id)
  } catch {
    playInfo.value = { id: lesson.id, locked: false, message: '视频暂未配置' }
  } finally {
    playLoading.value = false
  }
  playerPanel.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function playFirstLesson() {
  const first = lessonList.value[0]
  if (first) {
    selectLesson(first)
  }
}

function startLearning() {
  enrolled.value = true
  const first = lessonList.value[0]
  if (first) {
    selectLesson(first)
  }
}

const outline = computed(() => {
  const detail = apiCourse.value
  const chapters = detail?.chapters || []
  if (chapters.length) {
    return chapters.map((chapter, index) => {
      const lessons = chapter.lessons || []
      const seconds = lessons.reduce((sum, lesson) => sum + (lesson.durationSeconds || 0), 0)
      return {
        no: String(index + 1).padStart(2, '0'),
        title: chapter.chapterTitle || `第 ${index + 1} 章`,
        desc: lessons.map((lesson) => lesson.lessonTitle).filter(Boolean).join(' · ') || '课程章节内容',
        time: seconds > 0 ? lessonDuration(seconds) : '按章节学习'
      }
    })
  }
  const lessons = detail?.lessons || []
  if (lessons.length) {
    const seconds = lessons.reduce((sum, lesson) => sum + (lesson.durationSeconds || 0), 0)
    return [
      {
        no: '01',
        title: '课程内容',
        desc: lessons.map((lesson) => lesson.lessonTitle).filter(Boolean).join(' · '),
        time: seconds > 0 ? lessonDuration(seconds) : '按课节学习'
      }
    ]
  }
  return [
    { no: '01', title: '课程导入与学习目标', desc: '建立整体认知，明确课程重点与应用场景。', time: '10 分钟' },
    { no: '02', title: '核心概念与标准要求', desc: '梳理关键术语、标准条款与常见误区。', time: course.value?.duration ?? '20 分钟' },
    { no: '03', title: '方法与工具实战', desc: '通过方法与模板演示，掌握可落地的操作路径。', time: '15 分钟' },
    { no: '04', title: '案例研讨与实施建议', desc: '结合真实场景分析与讲师建议，形成行动计划。', time: '10 分钟' }
  ]
})

/** 同标签相关课程（不含当前课程） */
const relatedCourses = computed(() => {
  const current = course.value
  if (!current) return []
  return allCourses.filter((item) => item.tag === current.tag && item.id !== current.id).slice(0, 3)
})

/** 推荐课程（不含当前课程） */
const recommendedCourses = computed(() => {
  const current = course.value
  if (!current) return []
  return allCourses.filter((item) => item.id !== current.id).slice(0, 3)
})

async function loadCourse() {
  const id = courseId.value
  apiCourse.value = null
  selectedLessonId.value = null
  playInfo.value = null
  authRequired.value = false
  if (!Number.isFinite(id)) return
  try {
    const data = await contentApi.courseDetail(id)
    if (data && data.id != null) apiCourse.value = data
  } catch (e: any) {
    apiCourse.value = null
    authRequired.value = e?.code === 401
  }
}

onMounted(loadCourse)
watch(courseId, loadCourse)
</script>

<template>
  <div v-if="course">
    <PageHero
      kicker="HHJCY ACADEMY / 课程详情"
      :title="course.title"
      :desc="course.desc"
      :image="course.image"
      :badge="course.tag"
      :stats="[
        { value: course.duration, label: '课程时长' },
        { value: course.level, label: '难度等级' },
        { value: course.format, label: '学习形式' }
      ]"
      :actions="[
        { label: enrolled ? '已加入学习' : '立即免费学习', href: '#enroll' },
        { label: '返回在线讲堂', href: '/courses' }
      ]"
      :crumbs="[
        { label: '首页', href: '/' },
        { label: '在线讲堂', href: '/courses' },
        { label: course.title }
      ]"
    />

    <section class="bg-white py-12 lg:py-16">
      <div class="site-container grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div class="space-y-8">
          <div ref="playerPanel" class="relative aspect-video overflow-hidden rounded-card border border-brand-line bg-brand-deep">
            <CoursePlayer
              v-if="hasPlaySource"
              :play-url="playInfo?.playUrl"
              :embed-url="playInfo?.embedUrl"
              :player-type="playInfo?.playerType"
              :poster="course.image"
              :title="selectedLesson?.lessonTitle || course.title"
            />
            <template v-else>
              <img :src="course.image" :alt="course.title" class="h-full w-full object-cover" />
              <div class="absolute inset-0 bg-brand-deep/55" />
              <div v-if="playInfo?.locked" class="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-white">
                <Lock :size="24" />
                <p class="text-[12.5px]">{{ playInfo.message || '该课时需报名后学习' }}</p>
                <button class="rounded-[3px] bg-white px-4 py-2 text-[11px] font-semibold text-brand" @click="startLearning">
                  报名学习
                </button>
              </div>
              <div v-else-if="playLoading" class="absolute inset-0 flex items-center justify-center text-[12px] text-white/80">
                正在加载视频…
              </div>
              <button
                v-else
                class="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white backdrop-blur transition hover:scale-105 hover:bg-white hover:text-brand"
                aria-label="播放课程"
                @click="playFirstLesson"
              >
                <Play :size="22" fill="currentColor" />
              </button>
              <div
                v-if="playInfo && !playInfo.locked && !playLoading"
                class="pointer-events-none absolute inset-x-0 bottom-10 text-center text-[11px] text-white/85"
              >
                {{ playInfo.message || '视频暂未配置' }}
              </div>
            </template>
            <div class="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/45 to-transparent p-4 text-[10px] text-white/80">
              <span>{{ selectedLesson?.lessonTitle || '课程视频' }}</span>
              <span v-if="selectedLesson">
                {{ lessonLocked(selectedLesson) ? '需报名' : selectedLesson.freePreview === '1' ? '试看' : '免费' }}
              </span>
              <span v-else>{{ course.duration }}</span>
            </div>
          </div>

          <section>
            <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />ABOUT THIS COURSE</p>
            <h2 class="mt-3 font-serif text-[24px] font-bold text-ink">课程介绍</h2>
            <p class="mt-3 text-[12.5px] leading-7 text-ink-soft">{{ course.desc }}</p>
            <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div v-for="item in [
                { icon: Clock3, label: '学习时长', value: course.duration },
                { icon: MonitorPlay, label: '学习形式', value: course.format },
                { icon: Award, label: '完成收获', value: '学习证明' }
              ]" :key="item.label" class="rounded-card border border-brand-line bg-brand-soft/40 p-4">
                <component :is="item.icon" :size="16" class="text-brand" />
                <p class="mt-2 text-[9.5px] text-ink-faint">{{ item.label }}</p>
                <p class="mt-1 text-[11.5px] font-medium text-ink">{{ item.value }}</p>
              </div>
            </div>
          </section>

          <section>
            <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />CURRICULUM</p>
            <h2 class="mt-3 font-serif text-[24px] font-bold text-ink">课程大纲</h2>
            <div v-if="lessonGroups.length" class="mt-4 space-y-4">
              <div v-for="group in lessonGroups" :key="group.id">
                <p class="text-[10px] font-semibold tracking-wide text-ink-faint">{{ group.title }}</p>
                <div class="mt-2 space-y-2">
                  <button
                    v-for="lesson in group.lessons"
                    :key="lesson.id"
                    type="button"
                    class="flex w-full items-center gap-3 rounded-card border p-3 text-left transition"
                    :class="selectedLessonId === lesson.id ? 'border-brand bg-brand-soft/50' : 'border-brand-line hover:border-brand/40'"
                    @click="selectLesson(lesson)"
                  >
                    <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <Lock v-if="lessonLocked(lesson)" :size="12" />
                      <Play v-else :size="12" fill="currentColor" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate font-serif text-[12.5px] font-bold text-ink">{{ lesson.lessonTitle }}</span>
                      <span class="mt-0.5 block text-[9.5px] text-ink-faint">
                        {{ lesson.lessonType === 'video' ? '视频课时' : lesson.lessonType === 'live' ? '直播' : lesson.lessonType === 'doc' ? '文档' : '测评' }}
                      </span>
                    </span>
                    <span v-if="lesson.freePreview === '1'" class="shrink-0 rounded-[2px] bg-brand-soft px-1.5 py-0.5 text-[9px] text-brand">试看</span>
                    <span class="shrink-0 text-[9.5px] text-ink-faint">
                      {{ lesson.durationSeconds ? lessonDuration(lesson.durationSeconds) : '' }}
                    </span>
                  </button>
                </div>
              </div>
            </div>
            <div v-else class="mt-4 space-y-2.5">
              <div v-for="item in outline" :key="item.no" class="flex items-start gap-4 rounded-card border border-brand-line p-4">
                <span class="font-serif text-[22px] font-bold leading-none text-brand/25">{{ item.no }}</span>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-3">
                    <p class="font-serif text-[13.5px] font-bold text-ink">{{ item.title }}</p>
                    <span class="shrink-0 text-[9.5px] text-ink-faint">{{ item.time }}</span>
                  </div>
                  <p class="mt-1 text-[10.5px] leading-5 text-ink-soft">{{ item.desc }}</p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />INSTRUCTOR</p>
            <h2 class="mt-3 font-serif text-[24px] font-bold text-ink">讲师团队</h2>
            <div class="mt-4 flex flex-col gap-4 rounded-card border border-brand-line bg-brand-soft/40 p-5 sm:flex-row sm:items-center">
              <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-brand/20 bg-white text-brand">
                <UserRound :size="24" />
              </span>
              <div>
                <p class="font-serif text-[15px] font-bold text-ink">我院培训中心专家讲师</p>
                <p class="mt-1 text-[10.5px] leading-5 text-ink-soft">由具备行业审核、项目咨询与培训经验的我院专家授课，结合真实案例与标准要求进行讲解。</p>
              </div>
            </div>
          </section>
        </div>

        <aside id="enroll" class="scroll-mt-32 lg:sticky lg:top-[210px]">
          <div class="rounded-card border border-brand-line bg-white p-5 shadow-card">
            <span class="inline-flex rounded-[2px] bg-brand-soft px-2 py-1 text-[9px] font-semibold text-brand">免费课程</span>
            <p class="mt-3 font-serif text-[30px] font-bold leading-none text-brand">¥0</p>
            <p class="mt-1 text-[10px] text-ink-faint">在线学习 · 随报随学</p>

            <button
              class="mt-4 flex w-full items-center justify-center gap-2 rounded-[3px] py-3 text-[12.5px] font-semibold transition"
              :class="enrolled ? 'bg-brand-soft text-brand' : 'bg-brand text-white hover:bg-brand-dark'"
              @click="startLearning"
            >
              <CheckCircle2 v-if="enrolled" :size="15" />
              {{ enrolled ? '已加入学习' : '立即免费学习' }}
              <ArrowRight v-if="!enrolled" :size="15" />
            </button>
            <AppLink href="/quote" class="mt-2 flex w-full items-center justify-center gap-1.5 rounded-[3px] border border-brand-line py-2.5 text-[11px] text-ink-soft transition hover:border-brand hover:text-brand">
              企业内训咨询
            </AppLink>

            <div class="mt-4 border-t border-brand-line/60 pt-4">
              <p class="text-[10.5px] font-medium text-ink">本课程包含</p>
              <ul class="mt-2 space-y-2">
                <li v-for="item in ['在线视频课程', '案例与工具模板', '课程知识测评', '学习完成记录']" :key="item" class="flex items-center gap-2 text-[10px] text-ink-soft">
                  <CheckCircle2 :size="11" class="text-brand/60" />{{ item }}
                </li>
              </ul>
            </div>
          </div>

          <div class="mt-4 rounded-card border border-brand-line bg-brand-soft/60 p-5">
            <p class="flex items-center gap-1.5 font-serif text-[13px] font-bold text-ink"><BookOpen :size="14" class="text-brand" />相关课程</p>
            <div class="mt-3 space-y-2">
              <AppLink
                v-for="item in relatedCourses"
                :key="item.id"
                :href="`/course/${item.id}`"
                class="flex items-center justify-between gap-2 border-b border-brand-line/60 pb-2 text-[10.5px] text-ink-soft transition hover:text-brand"
              >
                <span class="truncate">{{ item.title }}</span>
                <span class="shrink-0 text-brand">→</span>
              </AppLink>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <section class="border-t border-brand-line/60 bg-brand-soft py-14">
      <div class="site-container">
        <div class="flex items-end justify-between">
          <div>
            <p class="flex items-center gap-2.5 eyebrow"><span class="h-[2px] w-6 bg-brand" />MORE COURSES</p>
            <h2 class="mt-2 font-serif text-[24px] font-bold text-ink">推荐课程</h2>
          </div>
          <AppLink href="/courses" class="flex items-center gap-1.5 text-[11.5px] text-ink-soft hover:text-brand">全部课程 <ArrowRight :size="13" /></AppLink>
        </div>
        <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AppLink
            v-for="item in recommendedCourses"
            :key="item.id"
            :href="`/course/${item.id}`"
            class="card group flex items-center gap-4 p-4 transition hover:border-brand/25 hover:shadow-card"
          >
            <div class="h-16 w-24 shrink-0 overflow-hidden rounded-[3px]">
              <img :src="item.image" :alt="item.title" loading="lazy" class="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div class="min-w-0 flex-1">
              <p class="truncate font-serif text-[13px] font-bold text-ink group-hover:text-brand">{{ item.title }}</p>
              <p class="mt-1 line-clamp-1 text-[10px] text-ink-soft">{{ item.sub }}</p>
              <p class="mt-1.5 text-[9.5px] text-ink-faint">{{ item.duration }} · {{ item.format }}</p>
            </div>
          </AppLink>
        </div>
      </div>
    </section>
  </div>

  <section v-else-if="authRequired" class="bg-white py-24">
    <div class="site-container flex flex-col items-center text-center">
      <p class="font-serif text-[28px] font-bold text-ink">该课程需登录后学习</p>
      <p class="mt-2 text-[12px] text-ink-soft">请先登录会员账号，登录后即可查看课程内容。</p>
      <div class="mt-5 flex gap-3">
        <AppLink href="/login" class="inline-flex items-center gap-2 rounded-[3px] bg-brand px-5 py-2.5 text-[12px] text-white">登录查看 <ArrowRight :size="14" /></AppLink>
        <AppLink href="/register" class="inline-flex items-center gap-2 rounded-[3px] border border-brand-line px-5 py-2.5 text-[12px] text-ink-soft hover:border-brand hover:text-brand">注册会员</AppLink>
      </div>
    </div>
  </section>

  <section v-else class="bg-white py-24">
    <div class="site-container flex flex-col items-center text-center">
      <p class="font-serif text-[28px] font-bold text-ink">课程暂未开放</p>
      <p class="mt-2 text-[12px] text-ink-soft">请返回在线讲堂选择其他课程。</p>
      <AppLink href="/courses" class="mt-5 inline-flex items-center gap-2 rounded-[3px] bg-brand px-5 py-2.5 text-[12px] text-white">返回在线讲堂 <ArrowRight :size="14" /></AppLink>
    </div>
  </section>
</template>
