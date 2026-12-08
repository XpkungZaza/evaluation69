/**
 * composables/useMenu.js
 * =====================================================================
 * กำหนดเมนูด้านซ้ายแยกตามบทบาทผู้ใช้ 3 กลุ่ม (HR, กรรมการ, ผู้รับการประเมิน)
 * โดยรวมทุกหน้าให้กระชับเหลือเพียง Dashboard และ Evaluation ตามที่ออกแบบไว้
 * =====================================================================
 */
import { ref, isRef, computed } from 'vue'

function normalizeRole(r) {
  const x = (r || '').toString().toLowerCase()
  if (x === 'evaluatee') return 'user'
  return ['admin', 'evaluator', 'user'].includes(x) ? x : 'user'
}

const MAP = {
  // บทบาทที่ 1: งานบุคลากร (HR / admin)
  admin: [
    {
      label: 'HR (งานบุคลากร)',
      items: [
        { label: 'Dashboard (HR)', to: '/hr', icon: 'mdi-view-dashboard-outline' },
        { label: 'Evaluation (จัดการระบบ)', to: '/hr/evaluation', icon: 'mdi-cog-outline' },
        { label: 'API Docs', href: 'http://localhost:7000/docs', target: '_blank', icon: 'mdi-book-open-outline' },
      ]
    }
  ],

  // บทบาทที่ 2: กรรมการผู้ประเมิน (evaluator -> หน้า /admin)
  evaluator: [
    {
      label: 'กรรมการผู้ประเมิน',
      items: [
        { label: 'Dashboard (กรรมการ)', to: '/admin', icon: 'mdi-view-dashboard-outline' },
        { label: 'Evaluation (ให้คะแนน)', to: '/admin/evaluation', icon: 'mdi-clipboard-check-outline' },
        { label: 'API Docs', href: 'http://localhost:7000/docs', target: '_blank', icon: 'mdi-book-open-outline' },
      ]
    }
  ],

  // บทบาทที่ 3: ผู้รับการประเมิน (evaluatee / user -> หน้า /me)
  user: [
    {
      label: 'ผู้รับการประเมิน',
      items: [
        { label: 'Dashboard (ข้อมูล & ผล)', to: '/me', icon: 'mdi-view-dashboard-outline' },
        { label: 'Evaluation (ประเมินตนเอง)', to: '/me/user', icon: 'mdi-star-check-outline' },
      ]
    }
  ]
}

export function useMenu(roleInput = 'user') {
  const r = isRef(roleInput) ? roleInput : ref(roleInput)
  const menu = computed(() => {
    const key = normalizeRole(r.value)
    return MAP[key] || MAP.user
  })
  return { menu }
}
