/**
 * controllers/evaluator.controller.js
 * =====================================================================
 * จัดการระบบส่วนของ กรรมการผู้ประเมิน (Evaluator / Admin) ตามเกณฑ์ข้อ 5.3
 * - 5.3.1 แสดงข้อมูลของผู้รับการประเมินที่ต้องประเมิน
 * - 5.3.2 แสดงหัวข้อ ตัวชี้วัด รายละเอียดข้อมูล และหลักฐานของผู้รับการประเมิน
 * - 5.3.3 แสดงคะแนนที่ผู้รับการประเมินประเมินตนเอง
 * - 5.3.4 & 5.3.8 ให้คะแนนและแก้ไขร่างคะแนนตามตัวชี้วัด
 * - 5.3.5 ให้ความคิดเห็นสรุปโดยภาพรวมของการประเมิน
 * - 5.3.6 แสดงผลลัพธ์การประเมินแต่ละตัวชี้วัดในรูปแบบตารางและภาพรวมรายบุคคล
 * - 5.3.7 & 5.3.9 ลงนามการประเมิน โดยแนบลายเซ็น
 * - 5.3.10 ยืนยันและส่งผลการประเมิน
 * =====================================================================
 */

const db = require("../db/knex");
const path = require("path");

// =====================================================================
// 5.3.1 แสดงรายชื่อผู้รับการประเมินที่กรรมการได้รับมอบหมาย
// =====================================================================
exports.listAssigned = async (req, res, next) => {
  try {
    const items = await db("assignments as a")
      .join("users as evale", "evale.id", "a.evaluatee_id")
      .join("evaluation_periods as p", "p.id", "a.period_id")
      .where("a.evaluator_id", req.user.id)
      .select(
        "a.id as assignment_id",
        "a.period_id",
        "p.name_th as period_name",
        "a.evaluatee_id",
        "evale.name_th as evaluatee_name",
        "evale.email as evaluatee_email",
        "a.role_type",
        "a.eval_status",
        "a.overall_comment",
        "a.signature_path",
        "a.submitted_at"
      )
      .orderBy("a.id", "desc");

    // คำนวณคะแนนเฉลี่ยของผู้รับการประเมินแต่ละคนที่กรรมการคนนี้ให้ไว้
    const results = await db("evaluation_results").where("evaluator_id", req.user.id);
    const enriched = items.map((item) => {
      const userScores = results.filter(
        (r) => r.evaluatee_id === item.evaluatee_id && r.period_id === item.period_id && r.score != null
      );
      const avg_score =
        userScores.length > 0
          ? Number((userScores.reduce((s, r) => s + Number(r.score), 0) / userScores.length).toFixed(2))
          : 0;
      return { ...item, avg_score, graded_count: userScores.length };
    });

    res.json({ success: true, data: enriched });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.3.2 & 5.3.3 & 5.3.6 ดึงข้อมูลหัวข้อ ตัวชี้วัด หลักฐาน และคะแนนตนเองของผู้รับการประเมิน
// =====================================================================
exports.getEvaluateeDetail = async (req, res, next) => {
  try {
    const assignmentId = req.params.assignmentId;
    const assignment = await db("assignments as a")
      .join("users as evale", "evale.id", "a.evaluatee_id")
      .join("evaluation_periods as p", "p.id", "a.period_id")
      .where({ "a.id": assignmentId, "a.evaluator_id": req.user.id })
      .select(
        "a.*",
        "evale.name_th as evaluatee_name",
        "evale.email as evaluatee_email",
        "p.name_th as period_name"
      )
      .first();

    if (!assignment) {
      return res.status(404).json({ success: false, message: "ไม่พบข้อมูลการมอบหมายประเมิน" });
    }

    const indicators = await db("indicators as i")
      .join("evaluation_topics as t", "t.id", "i.topic_id")
      .where("i.active", 1)
      .select("i.*", "t.title_th as topic_title")
      .orderBy("i.topic_id", "asc")
      .orderBy("i.id", "asc");

    const evidenceItems = await db("self_evidence_items").where({
      period_id: assignment.period_id,
      evaluatee_id: assignment.evaluatee_id,
    });

    const selfEvals = await db("self_evaluations").where({
      period_id: assignment.period_id,
      evaluatee_id: assignment.evaluatee_id,
    });

    const evaluatorScores = await db("evaluation_results").where({
      period_id: assignment.period_id,
      evaluatee_id: assignment.evaluatee_id,
      evaluator_id: req.user.id,
    });

    const rows = indicators.map((ind) => {
      const items = evidenceItems.filter((x) => x.indicator_id === ind.id);
      const self = selfEvals.find((x) => x.indicator_id === ind.id) || null;
      const given = evaluatorScores.find((x) => x.indicator_id === ind.id) || null;
      return {
        ...ind,
        evidence_items: items,
        self_eval: self,
        evaluator_result: given,
      };
    });

    res.json({ success: true, data: { assignment, indicators: rows } });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.3.4, 5.3.5, 5.3.8 บันทึกร่างคะแนนตามตัวชี้วัด และความคิดเห็นสรุป (แก้ไขได้)
// =====================================================================
exports.saveDraft = async (req, res, next) => {
  try {
    const assignmentId = req.params.assignmentId;
    const assignment = await db("assignments")
      .where({ id: assignmentId, evaluator_id: req.user.id })
      .first();

    if (!assignment) return res.status(404).json({ success: false, message: "ไม่พบข้อมูลการมอบหมาย" });
    if (assignment.eval_status === "submitted") {
      return res.status(400).json({ success: false, message: "ยืนยันผลแล้ว ไม่สามารถแก้ไขได้" });
    }

    const { scores = [], overall_comment = "" } = req.body || {};

    await db.transaction(async (trx) => {
      for (const s of scores) {
        const existing = await trx("evaluation_results")
          .where({
            period_id: assignment.period_id,
            evaluatee_id: assignment.evaluatee_id,
            evaluator_id: req.user.id,
            indicator_id: s.indicator_id,
          })
          .first();

        const payload = {
          score: s.score ?? null,
          value_yes_no: s.value_yes_no ?? null,
          notes: s.notes || "",
          status: "draft",
        };

        if (existing) {
          await trx("evaluation_results").where({ id: existing.id }).update(payload);
        } else {
          await trx("evaluation_results").insert({
            period_id: assignment.period_id,
            evaluatee_id: assignment.evaluatee_id,
            evaluator_id: req.user.id,
            topic_id: s.topic_id,
            indicator_id: s.indicator_id,
            ...payload,
          });
        }
      }

      await trx("assignments").where({ id: assignment.id }).update({
        overall_comment,
        eval_status: "draft",
      });
    });

    res.json({ success: true, message: "บันทึกร่างคะแนนและความคิดเห็นสำเร็จ" });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.3.7 & 5.3.9 แนบลายเซ็นกรรมการ
// =====================================================================
exports.uploadSignature = async (req, res, next) => {
  try {
    const assignmentId = req.params.assignmentId;
    const assignment = await db("assignments")
      .where({ id: assignmentId, evaluator_id: req.user.id })
      .first();

    if (!assignment) return res.status(404).json({ success: false, message: "ไม่พบข้อมูลการมอบหมาย" });
    if (!req.file) return res.status(400).json({ success: false, message: "กรุณาเลือกไฟล์รูปลายเซ็น" });

    const uploadsRoot = path.join(__dirname, "..", "uploads");
    const rel = path.relative(uploadsRoot, req.file.path).replace(/\\/g, "/");
    const signature_path = `/uploads/${rel}`;

    await db("assignments").where({ id: assignment.id }).update({ signature_path });
    res.json({ success: true, message: "แนบลายเซ็นสำเร็จ", data: { signature_path } });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.3.10 ยืนยันและส่งผลการประเมิน (Lock ไม่ให้แก้ไขต่อ)
// =====================================================================
exports.submitEvaluation = async (req, res, next) => {
  try {
    const assignmentId = req.params.assignmentId;
    const assignment = await db("assignments")
      .where({ id: assignmentId, evaluator_id: req.user.id })
      .first();

    if (!assignment) return res.status(404).json({ success: false, message: "ไม่พบข้อมูลการมอบหมาย" });

    await db.transaction(async (trx) => {
      await trx("evaluation_results")
        .where({
          period_id: assignment.period_id,
          evaluatee_id: assignment.evaluatee_id,
          evaluator_id: req.user.id,
        })
        .update({ status: "submitted" });

      await trx("assignments")
        .where({ id: assignment.id })
        .update({ eval_status: "submitted", submitted_at: db.fn.now() });
    });

    res.json({ success: true, message: "ยืนยันและส่งผลการประเมินเรียบร้อยแล้ว" });
  } catch (e) { next(e); }
};
