// ~/composables/useMenu.js
import { ref, isRef, computed } from 'vue'

// ถ้า backend ส่ง 'evaluatee' ให้ map มาเป็น 'user'
function normalizeRole(r) {
  const x = (r || '').toString().toLowerCase()
  if (x === 'evaluatee') return 'user'
  return ['admin', 'evaluator', 'user'].includes(x) ? x : 'user'
}

const MAP = {
  admin: [
    {
      label: 'MAIN',
      items: [
        { label: 'Dashboard', to: '/',              icon: 'mdi-view-dashboard-outline' },
        { label: 'Upload',    to: '/upload',        icon: 'mdi-tray-arrow-up' },
      ]
    },
    {
      label: 'MANAGEMENT (หน้า Admin รวม)',
      items: [
        { label: 'จัดการผู้ใช้ (Users)', to: '/',       icon: 'mdi-account-cog-outline' },
        { label: 'งานบุคลากร (Admin)',  to: '/admin',  icon: 'mdi-view-dashboard-edit-outline' },
        { label: 'API Docs', href: 'http://localhost:7000/docs', target: '_blank', icon: 'mdi-book-open-outline' },
      ]
    }
  ],

  evaluator: [
    {
      label: 'MAIN',
      items: [
        { label: 'Dashboard', to: '/',       icon: 'mdi-view-dashboard-outline' },
        { label: 'Upload',    to: '/upload', icon: 'mdi-tray-arrow-up' },
      ]
    },
    {
      label: 'EVALUATION (หน้ากรรมการรวม)',
      items: [
        { label: 'ประเมินผล (Evaluator)', to: '/me/feedback', icon: 'mdi-lead-pencil' },
        { label: 'API Docs', href: 'http://localhost:7000/docs', target: '_blank', icon: 'mdi-book-open-outline' },
      ]
    }
  ],

  user: [
    {
      label: 'MAIN',
      items: [
        { label: 'Dashboard', to: '/',       icon: 'mdi-view-dashboard-outline' },
        { label: 'Upload',    to: '/upload', icon: 'mdi-tray-arrow-up' },
      ]
    },
    {
      label: 'MY EVALUATION (หน้าผู้รับประเมินรวม)',
      items: [
        { label: 'ประเมินตนเอง & Export', to: '/me/self-score', icon: 'mdi-star-check-outline' },
        { label: 'หน้ากรรมการ (ทดสอบ)',    to: '/me/feedback',   icon: 'mdi-message-draw' },
      ]
    }
  ]
}

export function useMenu(roleInput = 'user') {
  const r = isRef(roleInput) ? roleInput : ref(roleInput)

  // ให้เมนูปลอดภัยแม้ role ยังไม่พร้อม (ตอน hydrate แรก ๆ)
  const menu = computed(() => {
    const key = normalizeRole(r.value)
    return MAP[key] || MAP.user
  })

  return { menu }
}
