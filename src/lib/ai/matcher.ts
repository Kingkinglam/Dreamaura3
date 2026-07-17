// lib/ai/matcher.ts
import type { DreamEntry } from '@/types/schema';

// Mock user database for demonstration
// In a real app, this would come from a database with vector embeddings
const mockUserDatabase: Array<{
  id: string;
  name: string;
  dreamAura: DreamEntry[]; // Array of dream entries for the user
  vectorEmbedding: number[]; // Mock embedding vector (150 dimensions)
}> = [
  {
    id: 'user1',
    name: 'Alex Morgan',
    dreamAura: [
      {
        id: 'dream1',
        user_id: 'user1',
        title: 'Flying over mountains',
        content: 'I was soaring above snow-capped peaks feeling completely free',
        date_experienced: '2024-01-15',
        date_recorded: '2024-01-16T08:30:00Z',
        lucidity_level: 4,
        emotion_tags: ['joy', 'freedom', 'awe'],
        symbols: ['mountains', 'flight', 'sky'],
        sleep_quality: 8,
        duration_minutes: 20,
        is_lucid: true,
        privacy_level: 'private',
        created_at: '2024-01-16T08:30:00Z',
        updated_at: '2024-01-16T08:30:00Z'
      }
    ],
    vectorEmbedding: Array.from({ length: 150 }, () => Math.random() * 2 - 1)
  },
  {
    id: 'user2',
    name: 'Sam Chen',
    dreamAura: [
      {
        id: 'dream2',
        user_id: 'user2',
        title: 'Ocean exploration',
        content: 'Swimming with bioluminescent creatures in deep ocean trenches',
        date_experienced: '2024-01-14',
        date_recorded: '2024-01-15T09:15:00Z',
        lucidity_level: 3,
        emotion_tags: ['wonder', 'curiosity', 'peace'],
        symbols: ['ocean', 'bioluminescence', 'creatures'],
        sleep_quality: 7,
        duration_minutes: 25,
        is_lucid: false,
        privacy_level: 'private',
        created_at: '2024-01-15T09:15:00Z',
        updated_at: '2024-01-15T09:15:00Z'
      }
    ],
    vectorEmbedding: Array.from({ length: 150 }, () => Math.random() * 2 - 1)
  },
  {
    id: 'user3',
    name: 'Taylor Johnson',
    dreamAura: [
      {
        id: 'dream3',
        user_id: 'user3',
        title: 'Ancient library discovery',
        content: 'Finding a hidden library filled with glowing books of forgotten knowledge',
        date_experienced: '2024-01-13',
        date_recorded: '2024-01-14T07:45:00Z',
        lucidity_level: 5,
        emotion_tags: ['curiosity', 'excitement', 'mystery'],
        symbols: ['library', 'books', 'knowledge', 'light'],
        sleep_quality: 9,
        duration_minutes: 30,
        is_lucid: true,
        privacy_level: 'private',
        created_at: '2024-01-14T07:45:00Z',
        updated_at: '2024-01-14T07:45:00Z'
      }
    ],
    vectorEmbedding: Array.from({ length: 150 }, () => Math.random() * 2 - 1)
  },
  {
    id: 'user4',
    name: 'Jordan Lee',
    dreamAura: [
      {
        id: 'dream4',
        user_id: 'user4',
        title: 'Garden of floating islands',
        content: 'Walking through gardens where islands float gently in a purple sky',
        date_experienced: '2024-01-12',
        date_recorded: '2024-01-13T10:20:00Z',
        lucidity_level: 2,
        emotion_tags: ['peace', 'wonder', 'serenity'],
        symbols: ['islands', 'garden', 'floating', 'sky'],
        sleep_quality: 6,
        duration_minutes: 18,
        is_lucid: false,
        privacy_level: 'private',
        created_at: '2024-01-13T10:20:00Z',
        updated_at: '2024-01-13T10:20:00Z'
      }
    ],
    vectorEmbedding: Array.from({ length: 150 }, () => Math.random() * 2 - 1)
  },
  {
    id: 'user5',
    name: 'Casey Rodriguez',
    dreamAura: [
      {
        id: 'dream5',
        user_id: 'user5',
        title: 'Time-traveling library',
        content: 'Exploring a library that exists outside of time with books from every era',
        date_experienced: '2024-01-11',
        date_recorded: '2024-01-12T06:50:00Z',
        lucidity_level: 4,
        emotion_tags: ['curiosity', 'awe', 'wonder'],
        symbols: ['library', 'time', 'books', 'knowledge'],
        sleep_quality: 8,
        duration_minutes: 35,
        is_lucid: true,
        privacy_level: 'private',
        created_at: '2024-01-12T06:50:00Z',
        updated_at: '2024-01-12T06:50:00Z'
      }
    ],
    vectorEmbedding: Array.from({ length: 150 }, () => Math.random() * 2 - 1)
  }
];

/**
 * Calculate cosine similarity between two vectors
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error('Vectors must be of equal length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Generate a mock dream aura vector from dream entries
 * In a real app, this would use an embedding model like OpenAI's text-embedding-ada-002
 */
export function generateDreamAuraVector(dreams: DreamEntry[]): number[] {
  // Simple mock: create a vector based on dream characteristics
  // In reality, you'd use NLP to embed the dream content

  // Initialize vector with zeros
  const vector = Array(150).fill(0);

  // Add contributions from each dream
  dreams.forEach(dream => {
    // Emotion contributions
    const emotionMap: Record<string, number> = {
      joy: 0.2, fear: -0.15, sadness: -0.1, anger: -0.2,
      surprise: 0.1, disgust: -0.1, trust: 0.15, anticipation: 0.1,
      confusion: -0.05, clarity: 0.2, peace: 0.15, anxiety: -0.1
    };

    dream.emotion_tags.forEach(emotion => {
      const index = Math.abs(emotion.charCodeAt(0)) % 150;
      vector[index] += emotionMap[emotion] || 0;
    });

    // Symbol contributions
    dream.symbols.forEach(symbol => {
      const index = Math.abs(symbol.charCodeAt(0)) % 150;
      vector[index] += 0.1;
    });

    // Lucidity contribution
    if (dream.lucidity_level !== null) {
      const index = 100; // Fixed position for lucidity
      vector[index] += (dream.lucidity_level / 5) * 0.3;
    }

    // Sleep quality contribution
    if (dream.sleep_quality !== null) {
      const index = 101; // Fixed position for sleep quality
      vector[index] += (dream.sleep_quality / 10) * 0.2;
    }
  });

  // Normalize vector
  const magnitude = Math.sqrt(
    vector.reduce((sum, val) => sum + val * val, 0)
  );

  if (magnitude > 0) {
    return vector.map(val => val / magnitude);
  }

  return vector;
}

/**
 * Find compatible successors based on dream aura similarity
 * @param currentUserDreamAura - The current user's dream entries
 * @param excludeUserId - ID of user to exclude from results (current user)
 * @returns Top 3 matches with similarity scores and resonance reports
 */
export async function findCompatibleSuccessors(
  currentUserDreamAura: DreamEntry[],
  excludeUserId: string
): Promise<Array<{
  id: string;
  name: string;
  similarity: number;
  resonanceReport: {
    whyMatched: string[];
    alignmentAreas: string[];
    suggestedProject: string;
  }
}>> {
  // Generate vector for current user
  const currentVector = generateDreamAuraVector(currentUserDreamAura);

  // Calculate similarities with all other users
  const similarities = mockUserDatabase
    .filter(user => user.id !== excludeUserId)
    .map(user => {
      // In a real app, we'd use the stored vector embedding
      // For mock, we'll generate it on the fly (not ideal but works for demo)
      const userVector = generateDreamAuraVector(user.dreamAura);
      const similarity = cosineSimilarity(currentVector, userVector);

      return {
        id: user.id,
        name: user.name,
        similarity,
        dreamAura: user.dreamAura
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3); // Top 3 matches

  // Generate resonance reports for each match
  const results = similarities.map(match => {
    const { whyMatched, alignmentAreas, suggestedProject } = generateResonanceReport(
      currentUserDreamAura,
      match.dreamAura
    );

    return {
      id: match.id,
      name: match.name,
      similarity: Math.round(match.similarity * 100) / 100, // Round to 2 decimal places
      resonanceReport: {
        whyMatched,
        alignmentAreas,
        suggestedProject
      }
    };
  });

  return results;
}

/**
 * Generate a resonance report explaining why two users matched
 */
function generateResonanceReport(
  user1Dreams: DreamEntry[],
  user2Dreams: DreamEntry[]
): {
  whyMatched: string[];
  alignmentAreas: string[];
  suggestedProject: string;
} {
  // Extract common themes from both users' dreams
  const user1Emotions = user1Dreams.flatMap(d => d.emotion_tags);
  const user2Emotions = user2Dreams.flatMap(d => d.emotion_tags);
  const commonEmotions = [...new Set(user1Emotions)]
    .filter(e => user2Emotions.includes(e));

  const user1Symbols = user1Dreams.flatMap(d => d.symbols);
  const user2Symbols = user2Dreams.flatMap(d => d.symbols);
  const commonSymbols = [...new Set(user1Symbols)]
    .filter(s => user2Symbols.includes(s));

  // Calculate average lucidity
  const user1Lucidity = user1Dreams.reduce((sum, d) =>
    sum + (d.lucidity_level ?? 0), 0) / user1Dreams.length;
  const user2Lucidity = user2Dreams.reduce((sum, d) =>
    sum + (d.lucidity_level ?? 0), 0) / user2Dreams.length;

  // Generate why matched insights
  const whyMatched: string[] = [];

  if (commonEmotions.length > 0) {
    whyMatched.push(
      `Shared emotional themes: ${commonEmotions.slice(0, 3).join(', ')}`
    );
  }

  if (commonSymbols.length > 0) {
    whyMatched.push(
      `Common dream symbols: ${commonSymbols.slice(0, 3).join(', ')}`
    );
  }

  const lucidityDiff = Math.abs(user1Lucidity - user2Lucidity);
  if (lucidityDiff < 1.5) {
    whyMatched.push(
      `Similar lucidity levels (${user1Lucidity.toFixed(1)} vs ${user2Lucidity.toFixed(1)})`
    );
  }

  if (whyMatched.length === 0) {
    whyMatched.push('Complementary dream patterns that balance each other');
  }

  // Generate alignment areas
  const alignmentAreas: string[] = [];

  if (commonEmotions.length > 0) {
    alignmentAreas.push('Emotional resonance');
  }

  if (commonSymbols.length > 0) {
    alignmentAreas.push('Symbolic imagery');
  }

  if (Math.abs(user1Lucidity - user2Lucidity) < 1) {
    alignmentAreas.push('Lucid dreaming compatibility');
  }

  // Check for complementary aspects
  const user1DominantEmotion = getDominantEmotion(user1Emotions);
  const user2DominantEmotion = getDominantEmotion(user2Emotions);

  if (user1DominantEmotion !== user2DominantEmotion) {
    alignmentAreas.push(`Emotional balance: ${user1DominantEmotion} & ${user2DominantEmotion}`);
  }

  if (alignmentAreas.length === 0) {
    alignmentAreas.push('Shared interest in dream exploration');
  }

  // Generate suggested project
  const suggestedProject = generateSuggestedProject(
    commonEmotions,
    commonSymbols,
    user1Lucidity,
    user2Lucidity
  );

  return {
    whyMatched,
    alignmentAreas,
    suggestedProject
  };
}

/**
 * Get the most frequent emotion in an array
 */
function getDominantEmotion(emotions: string[]): string {
  if (emotions.length === 0) return 'neutral';

  const frequency: Record<string, number> = {};
  emotions.forEach(e => {
    frequency[e] = (frequency[e] || 0) + 1;
  });

  return Object.entries(frequency)
    .sort(([,a], [,b]) => b - a)
    [0][0];
}

/**
 * Generate a suggested collaborative project based on dream analysis
 */
function generateSuggestedProject(
  commonEmotions: string[],
  commonSymbols: string[],
  lucidity1: number,
  lucidity2: number
): string {
  const avgLucidity = (lucidity1 + lucidity2) / 2;

  // Base project ideas
  const projects = [
    "Create a collaborative dream journal exploring shared symbols",
    "Develop a guided meditation series based on common emotional themes",
    "Design an art installation representing your shared dream landscapes",
    "Write a short story anthology featuring your dream elements",
    "Build a dream interpretation toolkit for others with similar patterns",
    "Create a soundscapes album inspired by your dream environments",
    "Develop a lucid dreaming training program together",
    "Design a tarot or oracle deck based on your shared dream symbols"
  ];

  // Select project based on common themes
  if (commonSymbols.includes('flight') || commonSymbols.includes('floating')) {
    return "Create an immersive VR experience of your shared flying/floating dreams";
  }

  if (commonSymbols.includes('library') || commonSymbols.includes('books')) {
    return "Collaborate on a dream-inspired knowledge base or wiki";
  }

  if (commonSymbols.includes('ocean') || commonSymbols.includes('water')) {
    return "Design a marine-themed dreamscape art series or installation";
  }

  if (commonEmotions.includes('joy') || commonEmotions.includes('peace')) {
    return "Develop a dream-based wellness workshop or retreat";
  }

  if (commonEmotions.includes('curiosity') || commonEmotions.includes('mystery')) {
    return "Create a mystery-solving game based on your dream symbols";
  }

  // Default based on lucidity
  if (avgLucidity > 3.5) {
    return "Develop a lucid dreaming training program together";
  }

  // Fallback to first project
  return projects[0];
}