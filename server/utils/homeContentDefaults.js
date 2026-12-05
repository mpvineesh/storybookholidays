// Mirrors src/services/homeContentDefaults.js on the frontend.
// "{region}" in any text is replaced with the active region on the site.
const buildHomeDefaults = () => ({
  key: "home",
  experience: {
    kicker: "Designed around your travel style",
    title: "A more attractive trip starts with better pacing.",
    cards: [
      {
        label: "Slow Luxury",
        title: "Thoughtful journeys with space to breathe",
        description:
          "We balance signature sights with quiet moments so your holiday feels restorative, not rushed.",
      },
      {
        label: "Local Insight",
        title: "{region} through stories, food, and culture",
        description:
          "From village life to living traditions, each route is shaped with local knowledge that adds depth to every stop.",
      },
      {
        label: "Seamless Support",
        title: "Everything arranged before you arrive",
        description:
          "Accommodation, transport, and activity planning come together in one coordinated experience from start to finish.",
      },
    ],
  },
});

module.exports = { buildHomeDefaults };
