/**
 * routes/evaluatee.routes.js
 * =====================================================================
 * เส้นทาง API สำหรับ ผู้รับการประเมิน (User / evaluatee)
 * ป้องกันด้วย auth('evaluatee') เพื่อความปลอดภัย
 * =====================================================================
 */
const router = require("express").Router();
const auth = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const ctrl = require("../controllers/evaluatee.controller");

// ข้อมูลส่วนตัว และเปลี่ยนรหัสผ่าน (5.2.1 - 5.2.2)
router.get("/profile", auth("evaluatee"), ctrl.getProfile);
router.put("/profile", auth("evaluatee"), ctrl.updateProfile);
router.post("/change-password", auth("evaluatee"), ctrl.changePassword);

// ภาพรวมตัวชี้วัด ความก้าวหน้า และความเห็นกรรมการ (5.2.7, 5.2.9)
router.get("/overview", auth("evaluatee"), ctrl.getOverview);

// เพิ่ม/ลบรายละเอียดประกอบการประเมินและไฟล์แนบ/URL (5.2.3 - 5.2.4)
router.post("/evidence", auth("evaluatee"), upload.single("file"), ctrl.addEvidenceItem);
router.delete("/evidence/:id", auth("evaluatee"), ctrl.deleteEvidenceItem);

// บันทึกและแก้ไขคะแนนประเมินตนเอง (5.2.5 - 5.2.6)
router.post("/self-eval", auth("evaluatee"), ctrl.saveSelfEvaluation);

module.exports = router;
