const db = require("../db/knex");

exports.list = async (req, res, next) => {
  try {
    const items = await db("indicators").select("*").orderBy("id", "desc");
    res.json({ success: true, items });
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { topic_id, name_th, description, weight, type } = req.body;
    const [id] = await db("indicators").insert({
      topic_id,
      code: "IND-" + Date.now(),
      name_th,
      description,
      weight,
      type,
      min_score: type === "yes_no" ? 0 : 1,
      max_score: type === "yes_no" ? 1 : 4,
      active: 1
    });
    res.status(201).json({ success: true, id });
  } catch (e) { next(e); }
};