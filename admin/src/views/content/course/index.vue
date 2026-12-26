<template>
  <div class="page-card p-4">
    <el-tabs v-model="tab">
      <el-tab-pane label="课程管理" name="course">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <el-input v-model="courseQuery.keyword" placeholder="课程名称 / 编码" clearable class="!w-56" @keyup.enter="loadCourses" />
          <el-select v-model="courseQuery.status" placeholder="全部状态" clearable class="!w-36">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已下线" value="offline" />
          </el-select>
          <el-button type="primary" @click="loadCourses">查询</el-button>
          <div class="flex-1" />
          <el-button v-hasPermi="'content:course:add'" type="primary" @click="openCourseCreate">新增课程</el-button>
        </div>

        <el-table v-loading="courseLoading" :data="courses" border stripe>
          <el-table-column label="课程" min-width="260">
            <template #default="{ row }">
              <div class="flex items-center gap-2">
                <el-image v-if="row.cover" :src="row.cover" fit="cover" class="h-9 w-16 shrink-0 rounded bg-brand-soft" />
                <div>
                  <p class="text-sm text-ink">{{ row.title }}</p>
                  <p class="text-xs text-ink-soft">{{ row.subTitle || row.courseCode || '-' }}</p>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="categoryName" label="分类" width="110" />
          <el-table-column prop="formatLabel" label="形式" width="90" />
          <el-table-column prop="levelLabel" label="难度" width="90" />
          <el-table-column label="时长" width="90">
            <template #default="{ row }">{{ row.durationMinutes || 0 }} 分钟</template>
          </el-table-column>
          <el-table-column label="价格" width="110">
            <template #default="{ row }">
              <span v-if="row.isFree === '1'" class="text-success">免费</span>
              <span v-else>￥{{ row.price ?? 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="row.status === 'published' ? 'success' : row.status === 'offline' ? 'info' : 'warning'" size="small">
                {{ statusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="sort" label="排序" width="70" />
          <el-table-column label="操作" width="330" fixed="right">
            <template #default="{ row }">
              <el-button v-hasPermi="'content:course:edit'" text type="primary" @click="openCourseEdit(row)">编辑</el-button>
              <el-button v-hasPermi="'content:course:list'" text @click="openLessons(row)">章节课时</el-button>
              <el-button v-hasPermi="'content:course:publish'" text :type="row.status === 'published' ? 'warning' : 'success'" @click="toggleCourse(row)">
                {{ row.status === 'published' ? '下线' : '发布' }}
              </el-button>
              <el-button v-hasPermi="'content:course:remove'" text type="danger" @click="removeCourse(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="mt-3 flex justify-end">
          <el-pagination
            v-model:current-page="courseQuery.pageNum"
            v-model:page-size="courseQuery.pageSize"
            :total="courseTotal"
            layout="total, prev, pager, next"
            @current-change="loadCourses"
          />
        </div>
      </el-tab-pane>

      <el-tab-pane label="讲师管理" name="lecturer">
        <div class="mb-3 flex items-center gap-2">
          <el-button v-hasPermi="'content:lecturer:add'" type="primary" @click="openLecturerCreate">新增讲师</el-button>
          <el-button @click="loadLecturers">刷新</el-button>
        </div>
        <el-table v-loading="lecturerLoading" :data="lecturers" border stripe>
          <el-table-column label="头像" width="90">
            <template #default="{ row }">
              <el-avatar v-if="row.avatar" :src="row.avatar" :size="36" />
              <el-avatar v-else :size="36">{{ row.lecturerName?.slice(0, 1) }}</el-avatar>
            </template>
          </el-table-column>
          <el-table-column prop="lecturerName" label="姓名" width="120" />
          <el-table-column prop="titleText" label="头衔" min-width="160" />
          <el-table-column prop="orgName" label="机构" min-width="160" />
          <el-table-column prop="expertise" label="擅长领域" min-width="200" />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="row.status === '0' ? 'success' : 'danger'" size="small">{{ row.status === '0' ? '正常' : '停用' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right">
            <template #default="{ row }">
              <el-button v-hasPermi="'content:lecturer:edit'" text type="primary" @click="openLecturerEdit(row)">编辑</el-button>
              <el-button v-hasPermi="'content:lecturer:remove'" text type="danger" @click="removeLecturer(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="公开课/直播排期" name="schedule">
        <div class="mb-3 flex items-center gap-2">
          <el-button v-hasPermi="'content:schedule:add'" type="primary" @click="openScheduleCreate">新增排期</el-button>
          <el-button @click="loadSchedules">刷新</el-button>
        </div>
        <el-table v-loading="scheduleLoading" :data="schedules" border stripe>
          <el-table-column prop="title" label="场次" min-width="220" />
          <el-table-column label="类型" width="100">
            <template #default="{ row }">{{ row.scheduleType === 'live' ? '在线直播' : '线下公开课' }}</template>
          </el-table-column>
          <el-table-column prop="city" label="城市" width="110" />
          <el-table-column prop="startTime" label="开始时间" width="170" />
          <el-table-column prop="endTime" label="结束时间" width="170" />
          <el-table-column prop="capacity" label="容量" width="80" />
          <el-table-column prop="signupDeadline" label="报名截止" width="170" />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="row.status === 'published' ? 'success' : row.status === 'offline' ? 'info' : 'warning'" size="small">
                {{ statusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="230" fixed="right">
            <template #default="{ row }">
              <el-button v-hasPermi="'content:schedule:edit'" text type="primary" @click="openScheduleEdit(row)">编辑</el-button>
              <el-button v-hasPermi="'content:schedule:edit'" text @click="toggleSchedule(row)">
                {{ row.status === 'published' ? '下线' : '发布' }}
              </el-button>
              <el-button v-hasPermi="'content:schedule:remove'" text type="danger" @click="removeSchedule(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <el-drawer v-model="courseDialog" :title="courseForm.id ? '编辑课程' : '新增课程'" size="880px" destroy-on-close>
      <el-form ref="courseFormRef" :model="courseForm" :rules="courseRules" label-width="90px">
        <el-row :gutter="12">
          <el-col :span="16">
            <el-form-item label="课程标题" prop="title">
              <el-input v-model="courseForm.title" maxlength="255" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="课程编码">
              <el-input v-model="courseForm.courseCode" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="副标题">
              <el-input v-model="courseForm.subTitle" maxlength="255" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="分类">
              <el-input v-model="courseForm.categoryName" maxlength="64" placeholder="如 体系标准" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="形式">
              <el-select v-model="courseForm.formatLabel" clearable class="w-full">
                <el-option label="录播" value="录播" />
                <el-option label="直播" value="直播" />
                <el-option label="线下" value="线下" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="难度">
              <el-select v-model="courseForm.levelLabel" clearable class="w-full">
                <el-option label="入门" value="入门" />
                <el-option label="进阶" value="进阶" />
                <el-option label="高级" value="高级" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="总时长">
              <el-input-number v-model="courseForm.durationMinutes" :min="0" :max="99999" />
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item label="封面">
              <div class="flex w-full items-center gap-2">
                <el-input v-model="courseForm.cover" placeholder="可粘贴文件服务地址" />
                <el-upload :show-file-list="false" :http-request="uploadCourseCover" accept="image/*">
                  <el-button>上传</el-button>
                </el-upload>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="讲师">
              <el-select v-model="courseForm.lecturerId" clearable placeholder="选择讲师" class="w-full">
                <el-option v-for="item in lecturers" :key="item.id" :label="item.lecturerName" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="课程介绍">
              <RichEditor v-model="courseForm.intro" :height="520" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="免费">
              <el-switch v-model="courseForm.isFree" active-value="1" inactive-value="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="价格">
              <el-input-number v-model="courseForm.price" :min="0" :precision="2" :disabled="courseForm.isFree === '1'" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="排序">
              <el-input-number v-model="courseForm.sort" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="游客可见">
              <el-switch v-model="courseForm.guestVisible" active-value="1" inactive-value="0" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="courseForm.status" class="w-full">
                <el-option label="草稿" value="draft" />
                <el-option label="已发布" value="published" />
                <el-option label="已下线" value="offline" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发布时间">
              <el-date-picker v-model="courseForm.publishTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="w-full" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="courseDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitCourse">保存</el-button>
      </template>
    </el-drawer>

    <el-drawer v-model="lessonDrawer" :title="`章节课时 · ${currentCourse?.title || ''}`" size="720px">
      <div class="mb-3 flex items-center gap-2">
        <el-button v-hasPermi="'content:course:lesson:add'" type="primary" @click="openChapterCreate">新增章节</el-button>
        <el-button @click="loadCourseDetail">刷新</el-button>
      </div>
      <el-empty v-if="!chapters.length" description="暂无章节，请先新增章节" />
      <div v-for="chapter in chapters" :key="chapter.id" class="mb-3 rounded border p-3" style="border-color: var(--el-border-color)">
        <div class="mb-2 flex items-center gap-2">
          <strong class="text-sm">{{ chapter.chapterTitle }}</strong>
          <el-button v-hasPermi="'content:course:lesson:add'" text type="primary" @click="openLessonCreate(chapter)">新增课时</el-button>
          <el-button v-hasPermi="'content:course:lesson:edit'" text @click="openChapterEdit(chapter)">改名</el-button>
          <el-button v-hasPermi="'content:course:lesson:remove'" text type="danger" @click="removeChapter(chapter)">删除章节</el-button>
        </div>
        <el-table :data="chapter.lessons || []" size="small" border>
          <el-table-column prop="lessonTitle" label="课时" min-width="180" />
          <el-table-column label="类型" width="90">
            <template #default="{ row }">{{ lessonTypeLabel(row.lessonType) }}</template>
          </el-table-column>
          <el-table-column label="时长" width="90">
            <template #default="{ row }">{{ Math.round((row.durationSeconds || 0) / 60) }} 分钟</template>
          </el-table-column>
          <el-table-column label="来源" width="100">
            <template #default="{ row }">{{ row.videoSource === 'local' ? '本地' : '第三方' }}</template>
          </el-table-column>
          <el-table-column label="试看" width="70">
            <template #default="{ row }">{{ row.freePreview === '1' ? '是' : '否' }}</template>
          </el-table-column>
          <el-table-column label="操作" width="160">
            <template #default="{ row }">
              <el-button v-hasPermi="'content:course:lesson:edit'" text type="primary" @click="openLessonEdit(row)">编辑</el-button>
              <el-button v-hasPermi="'content:course:lesson:remove'" text type="danger" @click="removeLesson(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-drawer>

    <el-dialog v-model="lessonDialog" :title="lessonForm.id ? '编辑课时' : '新增课时'" width="700px" destroy-on-close>
      <el-form label-width="100px">
        <el-form-item label="课时标题">
          <el-input v-model="lessonForm.lessonTitle" maxlength="255" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="类型">
              <el-select v-model="lessonForm.lessonType" class="w-full">
                <el-option label="视频" value="video" />
                <el-option label="直播" value="live" />
                <el-option label="文档" value="doc" />
                <el-option label="测评" value="quiz" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="时长（秒）">
              <el-input-number v-model="lessonForm.durationSeconds" :min="0" :max="999999" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="视频来源">
              <el-select v-model="lessonForm.videoSource" class="w-full">
                <el-option label="本地文件" value="local" />
                <el-option label="第三方地址" value="third_party" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="播放器">
              <el-select v-model="lessonForm.playerType" class="w-full">
                <el-option label="MP4 直链" value="mp4" />
                <el-option label="HLS" value="hls" />
                <el-option label="iframe 嵌入" value="iframe" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="播放地址">
          <el-input v-model="lessonForm.playUrl" placeholder="本地或第三方直链地址" />
        </el-form-item>
        <el-form-item label="嵌入地址">
          <el-input v-model="lessonForm.embedUrl" placeholder="playerType=iframe 时填写" />
        </el-form-item>
        <el-form-item label="试播检测">
          <div class="flex flex-wrap items-center gap-3">
            <el-button size="small" :loading="probing" @click="probeLesson">检测播放地址</el-button>
            <span
              v-if="probeResult"
              class="text-xs"
              :class="probeResult.available ? 'text-emerald-600' : 'text-red-500'"
            >
              {{ probeResult.message }}
              <span v-if="probeResult.httpStatus">（HTTP {{ probeResult.httpStatus }}，{{ probeResult.elapsedMs }}ms）</span>
            </span>
          </div>
        </el-form-item>
        <el-form-item v-if="lessonForm.videoSource === 'local'" label="本地视频">
          <div class="flex w-full items-center gap-2">
            <el-input v-model="lessonForm.playUrl" placeholder="上传后自动填写地址" />
            <el-upload :show-file-list="false" :http-request="uploadLessonVideo" accept="video/*">
              <el-button>上传</el-button>
            </el-upload>
          </div>
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="提供方">
              <el-input v-model="lessonForm.videoProvider" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="视频 ID">
              <el-input v-model="lessonForm.videoId" maxlength="128" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="试看">
              <el-switch v-model="lessonForm.freePreview" active-value="1" inactive-value="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="排序">
              <el-input-number v-model="lessonForm.sort" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态">
              <el-select v-model="lessonForm.status" class="w-full">
                <el-option label="正常" value="0" />
                <el-option label="停用" value="1" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="lessonDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitLesson">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="lecturerDialog" :title="lecturerForm.id ? '编辑讲师' : '新增讲师'" width="600px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="姓名">
          <el-input v-model="lecturerForm.lecturerName" maxlength="64" />
        </el-form-item>
        <el-form-item label="头像">
          <el-input v-model="lecturerForm.avatar" placeholder="可粘贴文件服务地址" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="头衔">
              <el-input v-model="lecturerForm.titleText" maxlength="128" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="机构">
              <el-input v-model="lecturerForm.orgName" maxlength="128" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="擅长领域">
          <el-input v-model="lecturerForm.expertise" maxlength="255" />
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="lecturerForm.bio" type="textarea" :rows="3" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number v-model="lecturerForm.sort" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="lecturerForm.status" class="w-full">
                <el-option label="正常" value="0" />
                <el-option label="停用" value="1" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="lecturerDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitLecturer">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="scheduleDialog" :title="scheduleForm.id ? '编辑排期' : '新增排期'" width="640px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="场次标题">
          <el-input v-model="scheduleForm.title" maxlength="255" />
        </el-form-item>
        <el-form-item label="关联课程">
          <el-select v-model="scheduleForm.courseId" clearable filterable class="w-full">
            <el-option v-for="item in courses" :key="item.id" :label="item.title" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="类型">
              <el-select v-model="scheduleForm.scheduleType" class="w-full">
                <el-option label="线下公开课" value="offline" />
                <el-option label="在线直播" value="live" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="城市">
              <el-input v-model="scheduleForm.city" maxlength="64" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开始时间">
              <el-date-picker v-model="scheduleForm.startTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间">
              <el-date-picker v-model="scheduleForm.endTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="容量">
              <el-input-number v-model="scheduleForm.capacity" :min="0" :max="99999" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报名截止">
              <el-date-picker v-model="scheduleForm.signupDeadline" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" class="w-full" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="回放地址">
          <el-input v-model="scheduleForm.replayUrl" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number v-model="scheduleForm.sort" :min="0" :max="9999" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="scheduleForm.status" class="w-full">
                <el-option label="草稿" value="draft" />
                <el-option label="已发布" value="published" />
                <el-option label="已下线" value="offline" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="scheduleDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitSchedule">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox, type UploadRequestOptions } from 'element-plus'
import RichEditor from '@/components/RichEditor.vue'
import {
  contentCourseApi,
  type ContentChapter,
  type ContentCourse,
  type ContentLecturer,
  type ContentLesson,
  type ContentSchedule,
  type MediaProbeResult
} from '@/api/content'
import { fileApi } from '@/api/system'

const tab = ref('course')
const saving = ref(false)

const courseLoading = ref(false)
const courses = ref<ContentCourse[]>([])
const courseTotal = ref(0)
const courseQuery = reactive({ pageNum: 1, pageSize: 10, keyword: '', status: '' })
const courseDialog = ref(false)
const courseFormRef = ref()
const courseForm = reactive({
  id: undefined as number | undefined,
  courseCode: '',
  title: '',
  subTitle: '',
  categoryName: '',
  levelLabel: '',
  formatLabel: '',
  durationMinutes: 0,
  cover: '',
  intro: '',
  price: 0,
  isFree: '1',
  lecturerId: undefined as number | undefined,
  guestVisible: '1',
  status: 'draft',
  sort: 0,
  publishTime: ''
})
const courseRules = { title: [{ required: true, message: '请输入课程标题', trigger: 'blur' }] }

const lessonDrawer = ref(false)
const currentCourse = ref<ContentCourse | null>(null)
const chapters = ref<ContentChapter[]>([])
const lessonDialog = ref(false)
const probing = ref(false)
const probeResult = ref<MediaProbeResult | null>(null)
const lessonForm = reactive({
  id: undefined as number | undefined,
  courseId: undefined as number | undefined,
  chapterId: undefined as number | undefined,
  lessonTitle: '',
  lessonType: 'video',
  durationSeconds: 0,
  videoFileId: undefined as number | undefined,
  videoSource: 'local',
  videoProvider: '',
  videoId: '',
  playUrl: '',
  embedUrl: '',
  playerType: 'mp4',
  freePreview: '0',
  sort: 0,
  status: '0'
})

const lecturerLoading = ref(false)
const lecturers = ref<ContentLecturer[]>([])
const lecturerDialog = ref(false)
const lecturerForm = reactive({
  id: undefined as number | undefined,
  lecturerName: '',
  avatar: '',
  titleText: '',
  orgName: '',
  bio: '',
  expertise: '',
  sort: 0,
  status: '0'
})

const scheduleLoading = ref(false)
const schedules = ref<ContentSchedule[]>([])
const scheduleDialog = ref(false)
const scheduleForm = reactive({
  id: undefined as number | undefined,
  title: '',
  courseId: undefined as number | undefined,
  scheduleType: 'offline',
  city: '',
  startTime: '',
  endTime: '',
  capacity: 0,
  signupDeadline: '',
  replayUrl: '',
  status: 'published',
  sort: 0
})

const statusLabel = (status: string) => ({ draft: '草稿', published: '已发布', offline: '已下线' }[status] || status)
const lessonTypeLabel = (type: string) => ({ video: '视频', live: '直播', doc: '文档', quiz: '测评' }[type] || type)

async function loadCourses() {
  courseLoading.value = true
  try {
    const data = await contentCourseApi.page({
      pageNum: courseQuery.pageNum,
      pageSize: courseQuery.pageSize,
      keyword: courseQuery.keyword || undefined,
      status: courseQuery.status || undefined
    })
    courses.value = data.list
    courseTotal.value = data.total
  } finally {
    courseLoading.value = false
  }
}

function openCourseCreate() {
  Object.assign(courseForm, {
    id: undefined,
    courseCode: '',
    title: '',
    subTitle: '',
    categoryName: '',
    levelLabel: '',
    formatLabel: '',
    durationMinutes: 0,
    cover: '',
    intro: '',
    price: 0,
    isFree: '1',
    lecturerId: undefined,
    guestVisible: '1',
    status: 'draft',
    sort: 0,
    publishTime: ''
  })
  courseDialog.value = true
}

function openCourseEdit(row: ContentCourse) {
  Object.assign(courseForm, {
    id: row.id,
    courseCode: row.courseCode || '',
    title: row.title,
    subTitle: row.subTitle || '',
    categoryName: row.categoryName || '',
    levelLabel: row.levelLabel || '',
    formatLabel: row.formatLabel || '',
    durationMinutes: row.durationMinutes || 0,
    cover: row.cover || '',
    intro: row.intro || '',
    price: row.price || 0,
    isFree: row.isFree || '1',
    lecturerId: row.lecturerId,
    guestVisible: row.guestVisible || '1',
    status: row.status,
    sort: row.sort || 0,
    publishTime: row.publishTime || ''
  })
  courseDialog.value = true
}

async function submitCourse() {
  await courseFormRef.value?.validate()
  saving.value = true
  try {
    const payload = { ...courseForm, publishTime: courseForm.publishTime || null }
    if (courseForm.id) {
      await contentCourseApi.update(payload)
      ElMessage.success('已保存')
    } else {
      await contentCourseApi.create(payload)
      ElMessage.success('已新增')
    }
    courseDialog.value = false
    await loadCourses()
  } finally {
    saving.value = false
  }
}

async function toggleCourse(row: ContentCourse) {
  await contentCourseApi.changeStatus(row.id, row.status === 'published' ? 'offline' : 'published')
  ElMessage.success('状态已更新')
  await loadCourses()
}

async function removeCourse(row: ContentCourse) {
  await ElMessageBox.confirm(`确定删除课程「${row.title}」及其章节课时吗？`, '删除确认', { type: 'warning' })
  await contentCourseApi.remove(row.id)
  ElMessage.success('已删除')
  await loadCourses()
}

async function openLessons(row: ContentCourse) {
  currentCourse.value = row
  lessonDrawer.value = true
  await loadCourseDetail()
}

async function loadCourseDetail() {
  if (!currentCourse.value) return
  const detail = await contentCourseApi.detail(currentCourse.value.id)
  chapters.value = detail.chapters || []
}

function openChapterCreate() {
  ElMessageBox.prompt('请输入章节标题', '新增章节', { inputValue: '' }).then(async ({ value }) => {
    if (!value || !currentCourse.value) return
    await contentCourseApi.createChapter({ courseId: currentCourse.value.id, chapterTitle: value, sort: chapters.value.length + 1 })
    ElMessage.success('章节已新增')
    await loadCourseDetail()
  })
}

function openChapterEdit(chapter: ContentChapter) {
  ElMessageBox.prompt('请输入章节标题', '编辑章节', { inputValue: chapter.chapterTitle }).then(async ({ value }) => {
    if (!value) return
    await contentCourseApi.updateChapter({ id: chapter.id, courseId: chapter.courseId, chapterTitle: value, sort: chapter.sort })
    ElMessage.success('已保存')
    await loadCourseDetail()
  })
}

async function removeChapter(chapter: ContentChapter) {
  await ElMessageBox.confirm(`删除章节「${chapter.chapterTitle}」将同时删除其下课时，是否继续？`, '删除确认', { type: 'warning' })
  await contentCourseApi.removeChapter(chapter.id)
  ElMessage.success('已删除')
  await loadCourseDetail()
}

function openLessonCreate(chapter: ContentChapter) {
  Object.assign(lessonForm, {
    id: undefined,
    courseId: chapter.courseId,
    chapterId: chapter.id,
    lessonTitle: '',
    lessonType: 'video',
    durationSeconds: 0,
    videoSource: 'local',
    videoProvider: '',
    videoId: '',
    playUrl: '',
    embedUrl: '',
    playerType: 'mp4',
    freePreview: '0',
    sort: (chapter.lessons || []).length + 1,
    status: '0'
  })
  probeResult.value = null
  lessonDialog.value = true
}

function openLessonEdit(row: ContentLesson) {
  Object.assign(lessonForm, {
    id: row.id,
    courseId: row.courseId,
    chapterId: row.chapterId,
    lessonTitle: row.lessonTitle,
    lessonType: row.lessonType,
    durationSeconds: row.durationSeconds || 0,
    videoSource: row.videoSource,
    videoProvider: row.videoProvider || '',
    videoId: row.videoId || '',
    playUrl: row.playUrl || '',
    embedUrl: row.embedUrl || '',
    playerType: row.playerType,
    freePreview: row.freePreview || '0',
    sort: row.sort || 0,
    status: row.status || '0'
  })
  probeResult.value = null
  lessonDialog.value = true
}

async function probeLesson() {
  if (!lessonForm.playUrl && !lessonForm.embedUrl) {
    ElMessage.warning('请先填写播放地址或嵌入地址')
    return
  }
  probing.value = true
  probeResult.value = null
  try {
    probeResult.value = await contentCourseApi.probeLesson({
      playUrl: lessonForm.playUrl,
      embedUrl: lessonForm.embedUrl,
      playerType: lessonForm.playerType
    })
  } finally {
    probing.value = false
  }
}

async function submitLesson() {
  saving.value = true
  try {
    if (lessonForm.id) {
      await contentCourseApi.updateLesson({ ...lessonForm })
      ElMessage.success('已保存')
    } else {
      await contentCourseApi.createLesson({ ...lessonForm })
      ElMessage.success('已新增')
    }
    lessonDialog.value = false
    await loadCourseDetail()
  } finally {
    saving.value = false
  }
}

async function removeLesson(row: ContentLesson) {
  await ElMessageBox.confirm(`确定删除课时「${row.lessonTitle}」吗？`, '删除确认', { type: 'warning' })
  await contentCourseApi.removeLesson(row.id)
  ElMessage.success('已删除')
  await loadCourseDetail()
}

async function loadLecturers() {
  lecturerLoading.value = true
  try {
    lecturers.value = await contentCourseApi.lecturers()
  } finally {
    lecturerLoading.value = false
  }
}

function openLecturerCreate() {
  Object.assign(lecturerForm, { id: undefined, lecturerName: '', avatar: '', titleText: '', orgName: '', bio: '', expertise: '', sort: 0, status: '0' })
  lecturerDialog.value = true
}

function openLecturerEdit(row: ContentLecturer) {
  Object.assign(lecturerForm, {
    id: row.id,
    lecturerName: row.lecturerName,
    avatar: row.avatar || '',
    titleText: row.titleText || '',
    orgName: row.orgName || '',
    bio: row.bio || '',
    expertise: row.expertise || '',
    sort: row.sort || 0,
    status: row.status || '0'
  })
  lecturerDialog.value = true
}

async function submitLecturer() {
  saving.value = true
  try {
    if (lecturerForm.id) {
      await contentCourseApi.updateLecturer({ ...lecturerForm })
      ElMessage.success('已保存')
    } else {
      await contentCourseApi.createLecturer({ ...lecturerForm })
      ElMessage.success('已新增')
    }
    lecturerDialog.value = false
    await loadLecturers()
  } finally {
    saving.value = false
  }
}

async function removeLecturer(row: ContentLecturer) {
  await ElMessageBox.confirm(`确定删除讲师「${row.lecturerName}」吗？`, '删除确认', { type: 'warning' })
  await contentCourseApi.removeLecturer(row.id)
  ElMessage.success('已删除')
  await loadLecturers()
}

async function loadSchedules() {
  scheduleLoading.value = true
  try {
    schedules.value = await contentCourseApi.schedules({})
  } finally {
    scheduleLoading.value = false
  }
}

function openScheduleCreate() {
  Object.assign(scheduleForm, {
    id: undefined,
    title: '',
    courseId: undefined,
    scheduleType: 'offline',
    city: '',
    startTime: '',
    endTime: '',
    capacity: 0,
    signupDeadline: '',
    replayUrl: '',
    status: 'published',
    sort: 0
  })
  scheduleDialog.value = true
}

function openScheduleEdit(row: ContentSchedule) {
  Object.assign(scheduleForm, {
    id: row.id,
    title: row.title,
    courseId: row.courseId,
    scheduleType: row.scheduleType,
    city: row.city || '',
    startTime: row.startTime || '',
    endTime: row.endTime || '',
    capacity: row.capacity || 0,
    signupDeadline: row.signupDeadline || '',
    replayUrl: row.replayUrl || '',
    status: row.status,
    sort: row.sort || 0
  })
  scheduleDialog.value = true
}

async function submitSchedule() {
  saving.value = true
  try {
    const payload = {
      ...scheduleForm,
      startTime: scheduleForm.startTime || null,
      endTime: scheduleForm.endTime || null,
      signupDeadline: scheduleForm.signupDeadline || null
    }
    if (scheduleForm.id) {
      await contentCourseApi.updateSchedule(payload)
      ElMessage.success('已保存')
    } else {
      await contentCourseApi.createSchedule(payload)
      ElMessage.success('已新增')
    }
    scheduleDialog.value = false
    await loadSchedules()
  } finally {
    saving.value = false
  }
}

async function toggleSchedule(row: ContentSchedule) {
  await contentCourseApi.changeScheduleStatus(row.id, row.status === 'published' ? 'offline' : 'published')
  ElMessage.success('状态已更新')
  await loadSchedules()
}

async function removeSchedule(row: ContentSchedule) {
  await ElMessageBox.confirm(`确定删除场次「${row.title}」吗？`, '删除确认', { type: 'warning' })
  await contentCourseApi.removeSchedule(row.id)
  ElMessage.success('已删除')
  await loadSchedules()
}

async function uploadCourseCover(options: UploadRequestOptions) {
  const file = await fileApi.upload(options.file, 'course')
  courseForm.cover = file.url || ''
  ElMessage.success('图片已上传')
}

async function uploadLessonVideo(options: UploadRequestOptions) {
  const file = await fileApi.upload(options.file, 'course-video')
  lessonForm.playUrl = file.url || ''
  lessonForm.videoFileId = undefined
  ElMessage.success('视频已上传')
}

onMounted(async () => {
  await Promise.all([loadCourses(), loadLecturers(), loadSchedules()])
})
</script>
