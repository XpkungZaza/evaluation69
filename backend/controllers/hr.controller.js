/**
 * controllers/hr.controller.js
 * =====================================================================
 * จัดการระบบส่วนของ งานบุคลากร (HR / Admin) ตามเกณฑ์ข้อ 5.1 และโจทย์พิเศษข้อ 8
 * เขียนด้วยหลักการพื้นฐาน (Knex + async/await) เพื่อให้อ่านและต่อยอดได้ง่าย
 * =====================================================================
 */

const db = require("../db/knex");
const bcrypt = require("bcrypt");

// =====================================================================
// 5.1.2 กำหนดช่วงเวลาเปิด-ปิดการประเมิน (evaluation_periods)
// =====================================================================
exports.listPeriods = async (req, res, next) => {
  try {
    const items = await db("evaluation_periods").orderBy("id", "desc");
    res.json({ success: true, data: items });
  } catch (e) { next(e); }
};

exports.createPeriod = async (req, res, next) => {
  try {
    const { code, name_th, buddhist_year, start_date, end_date, is_active = 1 } = req.body || {};
    if (!code || !name_th || !start_date || !end_date) {
      return res.status(400).json({ success: false, message: "กรุณากรอกข้อมูลรอบประเมินให้ครบถ้วน" });
    }
    const year = Number(buddhist_year) || new Date(start_date).getFullYear() + 543;
    const [id] = await db("evaluation_periods").insert({
      code,
      name_th,
      buddhist_year: year,
      start_date,
      end_date,
      is_active: is_active ? 1 : 0,
    });
    const created = await db("evaluation_periods").where({ id }).first();
    res.status(201).json({ success: true, message: "เพิ่มช่วงเวลาการประเมินสำเร็จ", data: created });
  } catch (e) { next(e); }
};

exports.updatePeriod = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name_th, start_date, end_date, is_active } = req.body || {};
    const payload = {};
    if (name_th != null) payload.name_th = name_th;
    if (start_date != null) payload.start_date = start_date;
    if (end_date != null) payload.end_date = end_date;
    if (is_active != null) payload.is_active = is_active ? 1 : 0;

    const updated = await db("evaluation_periods").where({ id }).update(payload);
    if (!updated) return res.status(404).json({ success: false, message: "ไม่พบช่วงเวลาการประเมิน" });
    const row = await db("evaluation_periods").where({ id }).first();
    res.json({ success: true, message: "อัปเดตช่วงเวลาสำเร็จ", data: row });
  } catch (e) { next(e); }
};

exports.deletePeriod = async (req, res, next) => {
  try {
    const deleted = await db("evaluation_periods").where({ id: req.params.id }).del();
    if (!deleted) return res.status(404).json({ success: false, message: "ไม่พบข้อมูล" });
    res.json({ success: true, message: "ลบช่วงเวลาสำเร็จ" });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.1.1 เพิ่ม/จัดการหัวข้อการประเมิน (evaluation_topics)
// =====================================================================
exports.listTopics = async (req, res, next) => {
  try {
    const items = await db("evaluation_topics").orderBy("id", "asc");
    res.json({ success: true, data: items });
  } catch (e) { next(e); }
};

exports.createTopic = async (req, res, next) => {
  try {
    const { code, title_th, description = "", weight = 0 } = req.body || {};
    if (!title_th) {
      return res.status(400).json({ success: false, message: "กรุณาระบุชื่อหัวข้อการประเมิน" });
    }
    const topicCode = code || `TOP-${Date.now()}`;
    const [id] = await db("evaluation_topics").insert({
      code: topicCode,
      title_th,
      description,
      weight: Number(weight) || 0,
      active: 1,
    });
    const created = await db("evaluation_topics").where({ id }).first();
    res.status(201).json({ success: true, message: "เพิ่มหัวข้อการประเมินสำเร็จ", data: created });
  } catch (e) { next(e); }
};

exports.updateTopic = async (req, res, next) => {
  try {
    const { title_th, description, weight, active } = req.body || {};
    const payload = {};
    if (title_th != null) payload.title_th = title_th;
    if (description != null) payload.description = description;
    if (weight != null) payload.weight = Number(weight);
    if (active != null) payload.active = active ? 1 : 0;

    const updated = await db("evaluation_topics").where({ id: req.params.id }).update(payload);
    if (!updated) return res.status(404).json({ success: false, message: "ไม่พบหัวข้อการประเมิน" });
    const row = await db("evaluation_topics").where({ id: req.params.id }).first();
    res.json({ success: true, message: "แก้ไขหัวข้อสำเร็จ", data: row });
  } catch (e) { next(e); }
};

exports.deleteTopic = async (req, res, next) => {
  try {
    const deleted = await db("evaluation_topics").where({ id: req.params.id }).del();
    if (!deleted) return res.status(404).json({ success: false, message: "ไม่พบหัวข้อ" });
    res.json({ success: true, message: "ลบหัวข้อสำเร็จ" });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.1.3 & 5.1.4 เพิ่ม/จัดการตัวชี้วัด และรูปแบบการประเมิน (มี/ไม่มี, สเกล 1-4)
// =====================================================================
exports.listIndicators = async (req, res, next) => {
  try {
    const items = await db("indicators as i")
      .leftJoin("evaluation_topics as t", "t.id", "i.topic_id")
      .select("i.*", "t.title_th as topic_title")
      .orderBy("i.topic_id", "asc")
      .orderBy("i.id", "asc");
    res.json({ success: true, data: items });
  } catch (e) { next(e); }
};

exports.createIndicator = async (req, res, next) => {
  try {
    const {
      topic_id,
      code,
      name_th,
      description = "",
      type = "score_1_4",
      weight = 1,
      evidence_note = "PDF หรือ URL",
    } = req.body || {};

    if (!topic_id || !name_th) {
      return res.status(400).json({ success: false, message: "กรุณาเลือกหัวข้อและระบุชื่อตัวชี้วัด" });
    }
    const indCode = code || `IND-${Date.now()}`;
    const [id] = await db("indicators").insert({
      topic_id,
      code: indCode,
      name_th,
      description,
      type, // 'yes_no' หรือ 'score_1_4'
      weight: Number(weight) || 1,
      min_score: type === "yes_no" ? 0 : 1,
      max_score: type === "yes_no" ? 1 : 4,
      evidence_note,
      active: 1,
    });
    const created = await db("indicators").where({ id }).first();
    res.status(201).json({ success: true, message: "เพิ่มตัวชี้วัดสำเร็จ", data: created });
  } catch (e) { next(e); }
};

exports.updateIndicator = async (req, res, next) => {
  try {
    const { topic_id, name_th, description, type, weight, evidence_note } = req.body || {};
    const payload = {};
    if (topic_id != null) payload.topic_id = topic_id;
    if (name_th != null) payload.name_th = name_th;
    if (description != null) payload.description = description;
    if (type != null) {
      payload.type = type;
      payload.min_score = type === "yes_no" ? 0 : 1;
      payload.max_score = type === "yes_no" ? 1 : 4;
    }
    if (weight != null) payload.weight = Number(weight);
    if (evidence_note != null) payload.evidence_note = evidence_note;

    const updated = await db("indicators").where({ id: req.params.id }).update(payload);
    if (!updated) return res.status(404).json({ success: false, message: "ไม่พบตัวชี้วัด" });
    const row = await db("indicators").where({ id: req.params.id }).first();
    res.json({ success: true, message: "อัปเดตตัวชี้วัดสำเร็จ", data: row });
  } catch (e) { next(e); }
};

exports.deleteIndicator = async (req, res, next) => {
  try {
    const deleted = await db("indicators").where({ id: req.params.id }).del();
    if (!deleted) return res.status(404).json({ success: false, message: "ไม่พบตัวชี้วัด" });
    res.json({ success: true, message: "ลบตัวชี้วัดสำเร็จ" });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.1.7 คืนค่ารหัสผ่านของผู้รับการประเมินและกรรมการ (Reset Password)
// =====================================================================
exports.resetPassword = async (req, res, next) => {
  try {
    const { new_password = "password123" } = req.body || {};
    const password_hash = await bcrypt.hash(new_password, 10);
    const updated = await db("users")
      .where({ id: req.params.id })
      .update({ password_hash, must_change_password: 1 });

    if (!updated) return res.status(404).json({ success: false, message: "ไม่พบผู้ใช้งาน" });
    res.json({
      success: true,
      message: `รีเซ็ตรหัสผ่านเป็น "${new_password}" สำเร็จ (ผู้ใช้ต้องเปลี่ยนรหัสเมื่อเข้าใช้งานครั้งถัดไป)`,
    });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.1.8 & 5.1.9 มอบหมายกรรมการ + กำหนดบทบาท (ประธาน / กรรมการร่วม)
// =====================================================================
exports.listAssignments = async (req, res, next) => {
  try {
    const items = await db("assignments as a")
      .join("evaluation_periods as p", "p.id", "a.period_id")
      .join("users as evalr", "evalr.id", "a.evaluator_id")
      .join("users as evale", "evale.id", "a.evaluatee_id")
      .select(
        "a.id",
        "a.period_id",
        "p.name_th as period_name",
        "a.evaluator_id",
        "evalr.name_th as evaluator_name",
        "a.evaluatee_id",
        "evale.name_th as evaluatee_name",
        "a.role_type",
        "a.eval_status",
        "a.overall_comment",
        "a.submitted_at"
      )
      .orderBy("a.id", "desc");
    res.json({ success: true, data: items });
  } catch (e) { next(e); }
};

exports.createAssignment = async (req, res, next) => {
  try {
    const { period_id, evaluator_id, evaluatee_id, role_type = "member" } = req.body || {};
    if (!period_id || !evaluator_id || !evaluatee_id) {
      return res.status(400).json({ success: false, message: "กรุณาเลือกรอบประเมิน กรรมการ และผู้รับการประเมิน" });
    }
    const exists = await db("assignments")
      .where({ period_id, evaluator_id, evaluatee_id })
      .first();
    if (exists) {
      return res.status(409).json({ success: false, message: "มีการมอบหมายคู่นี้ในรอบประเมินนี้แล้ว" });
    }
    const [id] = await db("assignments").insert({
      period_id,
      evaluator_id,
      evaluatee_id,
      role_type, // 'chairman' (ประธาน) หรือ 'member' (กรรมการร่วม)
      eval_status: "pending",
    });
    const created = await db("assignments").where({ id }).first();
    res.status(201).json({ success: true, message: "มอบหมายกรรมการสำเร็จ", data: created });
  } catch (e) { next(e); }
};

exports.updateAssignment = async (req, res, next) => {
  try {
    const { role_type } = req.body || {};
    const updated = await db("assignments")
      .where({ id: req.params.id })
      .update({ role_type });
    if (!updated) return res.status(404).json({ success: false, message: "ไม่พบข้อมูลการมอบหมาย" });
    res.json({ success: true, message: "อัปเดตบทบาทกรรมการสำเร็จ" });
  } catch (e) { next(e); }
};

exports.deleteAssignment = async (req, res, next) => {
  try {
    const deleted = await db("assignments").where({ id: req.params.id }).del();
    if (!deleted) return res.status(404).json({ success: false, message: "ไม่พบข้อมูล" });
    res.json({ success: true, message: "ลบการมอบหมายสำเร็จ" });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.1.10 - 5.1.13 & 8.1 Dashboard สรุปสถิติภาพรวม สถานะกรรมการ ร้อยละ รายงาน
// =====================================================================
exports.getDashboard = async (req, res, next) => {
  try {
    // 1) จำนวนผู้รับการประเมินและกรรมการทั้งหมด
    const users = await db("users").select("id", "name_th", "email", "role");
    const evaluatees = users.filter((u) => u.role === "evaluatee");
    const evaluators = users.filter((u) => u.role === "evaluator");
    const totalIndicatorsRow = await db("indicators").where({ active: 1 }).count("id as cnt").first();
    const totalIndicators = Number(totalIndicatorsRow?.cnt || 0);

    // 2) สถานะการประเมินของกรรมการแต่ละคน (5.1.11)
    const committeeStatus = await db("assignments as a")
      .join("users as evalr", "evalr.id", "a.evaluator_id")
      .join("users as evale", "evale.id", "a.evaluatee_id")
      .join("evaluation_periods as p", "p.id", "a.period_id")
      .select(
        "a.id",
        "p.name_th as period_name",
        "evalr.id as evaluator_id",
        "evalr.name_th as evaluator_name",
        "a.role_type",
        "evale.id as evaluatee_id",
        "evale.name_th as evaluatee_name",
        "a.eval_status",
        "a.overall_comment",
        "a.submitted_at"
      )
      .orderBy("a.id", "desc");

    // 3) ผลคะแนนสรุปรายตัวชี้วัดและผู้รับการประเมิน (5.1.10)
    const results = await db("evaluation_results as r")
      .join("users as evale", "evale.id", "r.evaluatee_id")
      .join("users as evalr", "evalr.id", "r.evaluator_id")
      .join("indicators as i", "i.id", "r.indicator_id")
      .join("evaluation_topics as t", "t.id", "r.topic_id")
      .select(
        "r.id",
        "r.evaluatee_id",
        "evale.name_th as evaluatee_name",
        "r.evaluator_id",
        "evalr.name_th as evaluator_name",
        "t.title_th as topic_title",
        "i.name_th as indicator_name",
        "i.type as indicator_type",
        "r.score",
        "r.value_yes_no",
        "r.notes",
        "r.status"
      );

    // 4) คำนวณร้อยละการบันทึกข้อมูลของแต่ละผู้รับการประเมิน (5.1.12) + คะแนนเฉลี่ย (5.1.13, 8.1)
    const selfItems = await db("self_evidence_items").select("evaluatee_id", "indicator_id");
    const selfScores = await db("self_evaluations").select("evaluatee_id", "indicator_id");

    const evaluateeSummary = evaluatees.map((u) => {
      const doneSet = new Set([
        ...selfItems.filter((x) => x.evaluatee_id === u.id).map((x) => x.indicator_id),
        ...selfScores.filter((x) => x.evaluatee_id === u.id).map((x) => x.indicator_id),
      ]);
      const percent = totalIndicators > 0 ? Math.round((doneSet.size / totalIndicators) * 100) : 0;

      const userScores = results.filter((r) => r.evaluatee_id === u.id && r.score != null);
      const avgScore =
        userScores.length > 0
          ? Number((userScores.reduce((sum, r) => sum + Number(r.score), 0) / userScores.length).toFixed(2))
          : 0;

      return {
        id: u.id,
        name_th: u.name_th,
        email: u.email,
        completed_indicators: doneSet.size,
        total_indicators: totalIndicators,
        progress_percent: percent,
        average_score: avgScore,
      };
    });

    // ค่าเฉลี่ยคะแนนภาพรวมทั้งระบบ (3.2.5.1 ข้อ 9 / 8.1)
    const scoredList = results.filter((r) => r.score != null);
    const overallAverage =
      scoredList.length > 0
        ? Number((scoredList.reduce((s, r) => s + Number(r.score), 0) / scoredList.length).toFixed(2))
        : 0;

    res.json({
      success: true,
      data: {
        stats: {
          total_evaluatees: evaluatees.length,
          total_evaluators: evaluators.length,
          total_indicators: totalIndicators,
          total_submitted: committeeStatus.filter((c) => c.eval_status === "submitted").length,
          overall_average: overallAverage,
        },
        committeeStatus,
        evaluateeSummary,
        results,
      },
    });
  } catch (e) { next(e); }
};

// =====================================================================
// 5.1.13 & 8.5 รายงานผลการประเมินรายบุคคล
// =====================================================================
exports.getIndividualReport = async (req, res, next) => {
  try {
    const evaluateeId = req.params.evaluateeId;
    const evaluatee = await db("users")
      .select("id", "name_th", "email", "role")
      .where({ id: evaluateeId })
      .first();
    if (!evaluatee) return res.status(404).json({ success: false, message: "ไม่พบข้อมูลผู้รับการประเมิน" });

    const scores = await db("evaluation_results as r")
      .join("indicators as i", "i.id", "r.indicator_id")
      .join("evaluation_topics as t", "t.id", "r.topic_id")
      .join("users as evalr", "evalr.id", "r.evaluator_id")
      .where("r.evaluatee_id", evaluateeId)
      .select(
        "t.title_th as topic_title",
        "i.name_th as indicator_name",
        "i.type as indicator_type",
        "i.weight",
        "evalr.name_th as evaluator_name",
        "r.score",
        "r.value_yes_no",
        "r.notes",
        "r.status"
      );

    const assignments = await db("assignments as a")
      .join("users as evalr", "evalr.id", "a.evaluator_id")
      .where("a.evaluatee_id", evaluateeId)
      .select("evalr.name_th as evaluator_name", "a.role_type", "a.overall_comment", "a.eval_status", "a.signature_path");

    res.json({
      success: true,
      data: { evaluatee, scores, assignments },
    });
  } catch (e) { next(e); }
};

// =====================================================================
// 8.3 & 8.4 โจทย์พิเศษ: สำรองข้อมูล (Backup) และกู้คืนข้อมูล (Restore) เป็น JSON
// =====================================================================
exports.backupData = async (req, res, next) => {
  try {
    const backup = {
      exported_at: new Date().toISOString(),
      evaluation_periods: await db("evaluation_periods").select("*"),
      evaluation_topics: await db("evaluation_topics").select("*"),
      indicators: await db("indicators").select("*"),
      assignments: await db("assignments").select("*"),
      self_evidence_items: await db("self_evidence_items").select("*"),
      self_evaluations: await db("self_evaluations").select("*"),
      evaluation_results: await db("evaluation_results").select("*"),
    };
    res.setHeader("Content-Disposition", `attachment; filename="pes-backup-${Date.now()}.json"`);
    res.json({ success: true, data: backup });
  } catch (e) { next(e); }
};

exports.restoreData = async (req, res, next) => {
  try {
    const payload = req.body?.data || req.body;
    if (!payload || !Array.isArray(payload.evaluation_topics)) {
      return res.status(400).json({ success: false, message: "รูปแบบไฟล์ Backup ไม่ถูกต้อง" });
    }

    // ใช้ Transaction เพื่อความปลอดภัยในการกู้คืนข้อมูล
    await db.transaction(async (trx) => {
      const insertIgnore = async (table, rows) => {
        if (!Array.isArray(rows) || rows.length === 0) return;
        for (const row of rows) {
          await trx(table).insert(row).onConflict("id").merge();
        }
      };

      await insertIgnore("evaluation_periods", payload.evaluation_periods);
      await insertIgnore("evaluation_topics", payload.evaluation_topics);
      await insertIgnore("indicators", payload.indicators);
      await insertIgnore("assignments", payload.assignments);
      await insertIgnore("self_evidence_items", payload.self_evidence_items);
      await insertIgnore("self_evaluations", payload.self_evaluations);
      await insertIgnore("evaluation_results", payload.evaluation_results);
    });

    res.json({ success: true, message: "กู้คืนข้อมูล (Restore) สำเร็จ" });
  } catch (e) { next(e); }
};
