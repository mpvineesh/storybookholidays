const HomeContent = require("../models/HomeContent");
const { buildHomeDefaults } = require("../utils/homeContentDefaults");

const HOME_KEY = "home";

const toText = (value) => (typeof value === "string" ? value.trim() : "");

const getHomeContent = async (_req, res, next) => {
  try {
    let document = await HomeContent.findOne({ key: HOME_KEY });

    if (!document) {
      document = await HomeContent.create(buildHomeDefaults());
    }

    return res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    return next(error);
  }
};

const upsertHomeContent = async (req, res, next) => {
  try {
    const experience = req.body?.experience || {};
    const cards = (Array.isArray(experience.cards) ? experience.cards : [])
      .map((card) => ({
        label: toText(card?.label),
        title: toText(card?.title),
        description: toText(card?.description),
      }))
      .filter((card) => card.label || card.title || card.description);

    const document = await HomeContent.findOneAndUpdate(
      { key: HOME_KEY },
      {
        $set: {
          key: HOME_KEY,
          experience: {
            kicker: toText(experience.kicker),
            title: toText(experience.title),
            cards,
          },
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getHomeContent,
  upsertHomeContent,
};
