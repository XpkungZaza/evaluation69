/**
 * routes/hr.routes.js
 * =====================================================================
 * เส้นทาง API สำหรับ งานบุคลากร (HR / admin)
 * ทุกเส้นทางถูกป้องกันด้วย auth('admin') ต้อง Login และมี role = 'admin' เท่านั้น
 * =====================================================================
 */
const router = require("express").Router();
const auth = require("../middlewares/auth");
const ctrl = require("../controllers/hr.controller");

// Dashboard และรายงาน (5.1.10 - 5.1.13, 8.1, 8.5)
router.get("/dashboard", auth("admin"), ctrl.getDashboard);
router.get("/reports/:evaluateeId", auth("admin"), ctrl.getIndividualReport);

// จัดการช่วงเวลาเปิด-ปิดการประเมิน (5.1.2)
router.get("/periods", auth("admin"), ctrl.listPeriods);
router.post("/periods", auth("admin"), ctrl.createPeriod);
router.put("/periods/:id", auth("admin"), ctrl.updatePeriod);
router.delete("/periods/:id", auth("admin"), ctrl.deletePeriod);

// จัดการหัวข้อการประเมิน (5.1.1)
router.get("/topics", auth("admin"), ctrl.listTopics);
router.post("/topics", auth("admin"), ctrl.createTopic);
router.put("/topics/:id", auth("admin"), ctrl.updateTopic);
router.delete("/topics/:id", auth("admin"), ctrl.deleteTopic);

// จัดการตัวชี้วัดและรูปแบบการประเมิน (5.1.3 - 5.1.4)
router.get("/indicators", auth("admin"), ctrl.listIndicators);
router.post("/indicators", auth("admin"), ctrl.createIndicator);
router.put("/indicators/:id", auth("admin"), ctrl.updateIndicator);
router.delete("/indicators/:id", auth("admin"), ctrl.deleteIndicator);

// คืนค่ารหัสผ่าน Reset Password (5.1.7)
router.post("/users/:id/reset-password", auth("admin"), ctrl.resetPassword);

// มอบหมายกรรมการและบทบาท (5.1.8 - 5.1.9)
router.get("/assignments", auth("admin"), ctrl.listAssignments);
router.post("/assignments", auth("admin"), ctrl.createAssignment);
router.put("/assignments/:id", auth("admin"), ctrl.updateAssignment);
router.delete("/assignments/:id", auth("admin"), ctrl.deleteAssignment);

// สำรองและกู้คืนข้อมูล Backup & Restore (8.3 - 8.4)
router.get("/backup", auth("admin"), ctrl.backupData);
router.post("/restore", auth("admin"), ctrl.restoreData);

module.exports = router;
