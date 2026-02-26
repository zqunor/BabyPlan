import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useBabyStore } from './baby'
import { milestoneApi } from '@/api/milestone'
import { VACCINE_LIST } from '@/utils/vaccines'
import { isDemoBaby } from '@/utils/constants'
import { DEMO_MILESTONES } from '@/utils/demoData'

export const useMilestoneStore = defineStore('milestone', () => {
  const milestones = ref([])
  const babyStore = useBabyStore()
  const loading = ref(false)

  const currentBabyMilestones = computed(() => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      return [...DEMO_MILESTONES].sort((a, b) => new Date(b.date) - new Date(a.date))
    }
    return milestones.value
      .filter(m => m.baby_id === babyStore.currentBabyId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const filteredMilestones = (type) => {
    if (!type || type === 'all') return currentBabyMilestones.value
    return currentBabyMilestones.value.filter(m => m.type === type)
  }

  const addMilestone = async (milestone) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    const newMilestone = await milestoneApi.add({
      ...milestone,
      baby_id: babyStore.currentBabyId
    })
    milestones.value.push(newMilestone)
    saveCache()
    return newMilestone
  }

  const updateMilestone = async (id, data) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    await milestoneApi.update({ _id: id, ...data })
    const index = milestones.value.findIndex(m => m._id === id)
    if (index !== -1) {
      milestones.value[index] = { ...milestones.value[index], ...data }
      saveCache()
    }
  }

  const deleteMilestone = async (id) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    await milestoneApi.delete(id)
    milestones.value = milestones.value.filter(m => m._id !== id)
    saveCache()
  }

  const saveCache = () => {
    uni.setStorageSync('milestones', milestones.value)
  }

  /**
   * 自动迁移：从旧版疫苗标题中解析 vaccine_name 和 dose_num
   * 两遍策略：
   *   Pass 1: 从标题中解析疫苗名和针数（如 "乙肝疫苗(第1/3针)"）
   *   Pass 2: 对仍缺少 dose_num 的记录，按日期排序自动编号
   */
  const migrateVaccineFields = async () => {
    // ===== Pass 0: 名称标准化（将非标准名映射到 VACCINE_LIST 标准名） =====
    const sortedVaccines = [...VACCINE_LIST].sort((a, b) => b.name.length - a.name.length)
    const hasNonStandardName = milestones.value.filter(
      m => m.type === 'vaccine' && m.vaccine_name && !VACCINE_LIST.find(v => v.name === m.vaccine_name)
    )
    for (const m of hasNonStandardName) {
      const match = sortedVaccines.find(v => v.name.includes(m.vaccine_name) || m.vaccine_name.includes(v.name))
      if (match && match.name !== m.vaccine_name) {
        const oldName = m.vaccine_name
        const idx = milestones.value.findIndex(x => x._id === m._id)
        if (idx !== -1) milestones.value[idx] = { ...milestones.value[idx], vaccine_name: match.name }
        milestoneApi.update({ _id: m._id, vaccine_name: match.name }).catch(() => {})
        console.log(`[疫苗迁移-P0] "${oldName}" → "${match.name}"`)
      }
    }

    // 需要迁移的范围：type=vaccine 且 缺少 vaccine_name 或 dose_num
    const allVaccines = milestones.value.filter(m => m.type === 'vaccine')
    const needsName = allVaccines.filter(m => !m.vaccine_name)
    const needsDose = allVaccines.filter(m => !m.dose_num)

    if (needsName.length === 0 && needsDose.length === 0 && hasNonStandardName.length === 0) return

    console.log(`[疫苗迁移] 非标名: ${hasNonStandardName.length}, 缺名称: ${needsName.length}, 缺针数: ${needsDose.length}`)




    // ===== Pass 1: 解析疫苗名称 =====
    for (const m of needsName) {
      const title = (m.title || '').trim()
      const content = (m.content || '').trim()
      const combined = title + ' ' + content

      let vaccineName = ''

      // 1a. 从预置疫苗库中精确匹配（按名称长度降序，优先长名）
      for (const v of sortedVaccines) {
        if (combined.includes(v.name)) {
          vaccineName = v.name
          break
        }
      }

      // 1b. 模糊提取 + 回映射到标准名
      if (!vaccineName) {
        let rawName = ''
        const vaccineWordMatch = title.match(/^(.+?疫苗|.+?苗)/)
        if (vaccineWordMatch) {
          rawName = vaccineWordMatch[1]
        } else {
          rawName = title
            .replace(/[\(（].*?[\)）]/g, '')
            .replace(/第\d+[/／]?\d*针?/g, '')
            .replace(/\s+/g, '')
            .trim()
        }
        // 尝试将提取的名称映射回 VACCINE_LIST 标准名
        if (rawName) {
          const match = sortedVaccines.find(v => v.name.includes(rawName) || rawName.includes(v.name))
          vaccineName = match ? match.name : rawName
        }
      }

      // 1c. 同时尝试提取显式针数
      let doseNum = 0
      const doseMatch = combined.match(/第\s*(\d+)\s*[/／]?\s*\d*\s*针/)
      if (doseMatch) doseNum = parseInt(doseMatch[1])

      if (vaccineName) {
        const updateData = { vaccine_name: vaccineName }
        if (doseNum > 0) updateData.dose_num = doseNum

        const idx = milestones.value.findIndex(x => x._id === m._id)
        if (idx !== -1) {
          milestones.value[idx] = { ...milestones.value[idx], ...updateData }
        }

        milestoneApi.update({ _id: m._id, ...updateData }).catch(e => {
          console.warn(`[疫苗迁移] 同步失败: ${m._id}`, e)
        })

        console.log(`[疫苗迁移-P1] "${title}" → ${vaccineName}, 第${doseNum || '?'}针`)
      }
    }

    // ===== Pass 2: 按疫苗名分组，为缺少 dose_num 的记录自动编号 =====
    const stillNeedsDose = milestones.value.filter(
      m => m.type === 'vaccine' && m.vaccine_name && !m.dose_num
    )

    if (stillNeedsDose.length > 0) {
      // 按疫苗名分组
      const groups = {}
      milestones.value
        .filter(m => m.type === 'vaccine' && m.vaccine_name)
        .forEach(m => {
          if (!groups[m.vaccine_name]) groups[m.vaccine_name] = []
          groups[m.vaccine_name].push(m)
        })

      for (const [name, items] of Object.entries(groups)) {
        // 按日期排序（最早优先）
        items.sort((a, b) => new Date(a.date) - new Date(b.date))

        // 已有 dose_num 的最大值
        const existingMax = Math.max(0, ...items.filter(i => i.dose_num).map(i => i.dose_num))

        // 为没有 dose_num 的记录分配序号
        let nextDose = 1
        items.forEach(item => {
          if (item.dose_num) {
            nextDose = item.dose_num + 1
            return
          }
          // 分配一个不冲突的 dose_num
          const assignedDose = nextDose
          nextDose++

          const idx = milestones.value.findIndex(x => x._id === item._id)
          if (idx !== -1) {
            milestones.value[idx] = { ...milestones.value[idx], dose_num: assignedDose }
          }

          milestoneApi.update({ _id: item._id, dose_num: assignedDose }).catch(e => {
            console.warn(`[疫苗迁移] 同步失败: ${item._id}`, e)
          })

          console.log(`[疫苗迁移-P2] "${name}" → 自动分配第${assignedDose}针`)
        })
      }
    }

    saveCache()
    console.log('[疫苗迁移] 全部完成')
  }

  const loadMilestones = async () => {
    const cached = uni.getStorageSync('milestones')
    if (cached) milestones.value = cached

    try {
      loading.value = true
      const list = await milestoneApi.list(babyStore.currentBabyId)
      milestones.value = list
      saveCache()
      // 加载后自动迁移旧数据
      await migrateVaccineFields()
    } catch (e) {
      console.error('loadMilestones error:', e)
    } finally {
      loading.value = false
    }
  }

  const batchAddMilestones = async (items) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return []
    }
    const results = []
    for (const item of items) {
      try {
        const newItem = await milestoneApi.add({ ...item, baby_id: babyStore.currentBabyId })
        milestones.value.push(newItem)
        results.push({ success: true })
      } catch (e) {
        results.push({ success: false, error: e.message })
      }
    }
    saveCache()
    return results
  }

  return {
    milestones,
    currentBabyMilestones,
    filteredMilestones,
    loading,
    addMilestone,
    batchAddMilestones,
    updateMilestone,
    deleteMilestone,
    loadMilestones
  }
})
