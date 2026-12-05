// Home page content shared by every region. Mirrors
// server/utils/homeContentDefaults.js and is shown until the API responds.
export const defaultHomeContent = {
  experience: {
    kicker: 'Designed around your travel style',
    title: 'A more attractive trip starts with better pacing.',
    cards: [
      {
        label: 'Slow Luxury',
        title: 'Thoughtful journeys with space to breathe',
        description:
          'We balance signature sights with quiet moments so your holiday feels restorative, not rushed.',
      },
      {
        label: 'Local Insight',
        title: '{region} through stories, food, and culture',
        description:
          'From village life to living traditions, each route is shaped with local knowledge that adds depth to every stop.',
      },
      {
        label: 'Seamless Support',
        title: 'Everything arranged before you arrive',
        description:
          'Accommodation, transport, and activity planning come together in one coordinated experience from start to finish.',
      },
    ],
  },
};

export const mergeHomeContent = (incoming) => ({
  experience: {
    ...defaultHomeContent.experience,
    ...(incoming?.experience || {}),
    cards: incoming?.experience?.cards || defaultHomeContent.experience.cards,
  },
});

// Swaps the "{region}" placeholder for the active region, e.g.
// "{region} through stories" -> "Kerala through stories" / "The world through stories".
export const fillRegion = (text, region) => {
  const name = region === 'World' ? 'the world' : region || 'Kerala';
  const filled = String(text || '').replace(/\{region\}/gi, name);
  return filled.charAt(0).toUpperCase() + filled.slice(1);
};
