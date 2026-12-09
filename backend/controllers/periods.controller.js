const db = require("../db/knex");

exports.list = async (req, res, next) => {
  try {
    const items = await db("evaluation_periods").select("*").orderBy("id", "desc");
    res.json({ success: true, items });
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { name_th, start_date, end_date } = req.body;
    const year = new Date(start_date).getFullYear() + 543;
    const [id] = await db("evaluation_periods").insert({
      code: "P-" + Date.now(),
      name_th,
      buddhist_year: year,
      start_date,
      end_date,
      is_active: 1
    });
    res.status(201).json({ success: true, id });
  } catch (e) { next(e); }
};