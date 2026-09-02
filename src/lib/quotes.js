// Spiritual quotes drawn from Sufi, Hindu, Buddhist, and Sikh traditions.
// Sourced from primary scripture (Bhagavad Gita, Dhammapada, Upanishads,
// Guru Granth Sahib) where possible, and from well-documented teachers and
// widely published translations otherwise. Rumi/Hafiz lines are standard
// English poetic renderings (as commonly published), not literal originals.
// Curated via manual review in QUOTES_REVIEW.md.
// One quote is chosen at random per intro screen render.
const QUOTES = [
  // Sufi
  { text: 'The wound is the place where the light enters you.', source: 'Rumi' },
  { text: 'Let yourself be silently drawn by the strange pull of what you really love.', source: 'Rumi' },
  { text: "Out beyond ideas of wrongdoing and rightdoing, there is a field. I'll meet you there.", source: 'Rumi' },
  { text: "Don't grieve. Anything you lose comes round in another form.", source: 'Rumi' },
  { text: 'What you seek is seeking you.', source: 'Rumi' },
  { text: 'Why do you stay in prison when the door is so wide open?', source: 'Rumi' },
  { text: 'The garden of the world has no limits, except in your mind.', source: 'Rumi' },
  { text: 'Silence is the language of God; all else is poor translation.', source: 'Rumi' },
  { text: 'Even after all this time, the sun never says to the earth, "You owe me." Look what happens with a love like that — it lights the whole sky.', source: 'Hafiz' },
  { text: 'My heart has become capable of every form: a pasture for gazelles, a temple for idols. I follow the religion of Love, whatever direction its caravan takes.', source: 'Ibn Arabi' },

  // Hindu
  { text: 'As a lamp in a windless place does not flicker, so is the disciplined mind of a yogi practicing meditation.', source: 'Bhagavad Gita 6.19' },
  { text: 'Let a person lift themselves by their own self; let them not lower themselves. The self alone is the friend of the self, and the self alone is the self’s enemy.', source: 'Bhagavad Gita 6.5' },
  { text: 'The wise see all beings in their own self, and their own self in all beings; that is why they do not hate anyone.', source: 'Isha Upanishad' },
  { text: 'Arise, awake, and stop not until the goal is reached.', source: 'Katha Upanishad' },
  { text: 'The world is the great gymnasium where we come to make ourselves strong.', source: 'Swami Vivekananda' },
  { text: 'Brahman alone is real; the world is a passing appearance; and the self is not different from Brahman.', source: 'Adi Shankaracharya' },

  // Buddhist
  { text: 'All that we are is the result of what we have thought.', source: 'Dhammapada 1' },
  { text: 'Hatred does not cease by hatred, but only by love; this is the eternal law.', source: 'Dhammapada 5' },
  { text: 'Conquer anger with non-anger; conquer badness with goodness.', source: 'Dhammapada 223' },
  { text: 'One who conquers oneself is greater than another who conquers a thousand times a thousand men on the battlefield.', source: 'Dhammapada 103' },
  { text: 'All conditioned things are impermanent — when one sees this with wisdom, one turns away from suffering.', source: 'Dhammapada 277' },
  { text: 'Health is the greatest gift, contentment the greatest wealth, a trusted friend the best relative.', source: 'Dhammapada 204' },
  { text: 'Walk as if you are kissing the Earth with your feet.', source: 'Thich Nhat Hanh' },
  { text: 'Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor.', source: 'Thich Nhat Hanh' },
  { text: 'The present moment is the only moment available to us, and it is the door to all moments.', source: 'Thich Nhat Hanh' },
  { text: 'Happiness is not something ready-made. It comes from your own actions.', source: 'Dalai Lama' },
  { text: 'Be kind whenever possible. It is always possible.', source: 'Dalai Lama' },

  // Sikh
  { text: 'Even kings and emperors with heaps of wealth and vast dominion cannot compare with an ant filled with the love of God.', source: 'Guru Granth Sahib' },
  { text: 'The One Light pervades all created beings; through this Light, we are all interconnected.', source: 'Guru Arjan Dev, Guru Granth Sahib' },
  { text: 'As fragrance abides in the flower, as reflection is within the mirror, so does your Lord abide within you. Look for Him therefore within yourself.', source: 'Guru Nanak, Guru Granth Sahib' },
  { text: 'Wherever I look, I see the One Lord present there; without the One Lord, there is no one else at all.', source: 'Guru Granth Sahib' },
  { text: 'Meditate on the Name, earn an honest living, and share with others.', source: 'Guru Nanak' },
  { text: 'Everything is within divine law, beyond the divine law is none. Nanak, if divine law is realized, then the words of ego are gone.', source: 'Guru Nanak, Japji Sahib' },
  { text: "Acceptance is swimming as the Guru has taught. Acceptance, O Nanak, you won't beg or fall. This is the name to reach the divine, for those who accept within their own mind.", source: 'Guru Nanak, Japji Sahib' },
  { text: "What's pleasing to you, to me is sublime. You're always eternal, O formless divine.", source: 'Guru Nanak, Japji Sahib' },
]

export function getRandomQuote() {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)]
}
