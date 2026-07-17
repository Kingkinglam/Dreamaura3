// lib/ai/legacy-bot.ts
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/schema';

type LegacyBotResponse = {
  text: string;
  type: 'fact' | 'inference' | 'no-data';
  sources: Array<{
    type: 'dream_entry' | 'project_memory';
    id: string;
    title: string;
    content: string;
  }>;
};

export class LegacyAgent {
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  /**
   * Query the legacy agent with a question
   * @param question - The user's question
   * @returns Response with color-coded text type and sources
   */
  async query(question: string): Promise<LegacyBotResponse> {
    // First, try to find direct facts in dream entries and project memories
    const facts = await this.getDirectFacts(question);

    if (facts.length > 0) {
      // We found direct facts, return them as green text
      const factText = facts
        .map(f => `"${f.title}": ${f.content}`)
        .join('\n\n');

      return {
        text: factText,
        type: 'fact',
        sources: facts.map(f => ({
          type: f.type,
          id: f.id,
          title: f.title,
          content: f.content
        }))
      };
    }

    // If no direct facts, try to make reasonable inferences
    const inferences = await this.makeInferences(question);

    if (inferences.length > 0) {
      // We can make inferences, return them as yellow text
      const inferenceText = inferences
        .map(i => `"${i.title}": ${i.content}`)
        .join('\n\n');

      return {
        text: inferenceText,
        type: 'inference',
        sources: inferences.map(i => ({
          type: i.type,
          id: i.id,
          title: i.title,
          content: i.content
        }))
      };
    }

    // No data available
    return {
      text: "The dreamer left no recorded information on this topic.",
      type: 'no-data',
      sources: []
    };
  }

  /**
   * Get direct facts from dream entries and project memories that relate to the question
   */
  private async getDirectFacts(question: string): Promise<Array<{
    type: 'dream_entry' | 'project_memory';
    id: string;
    title: string;
    content: string;
  }>> {
    // Convert question to lowercase for matching
    const lowerQuestion = question.toLowerCase();

    // Extract potential keywords from the question
    const keywords = this.extractKeywords(lowerQuestion);

    const facts: Array<{
      type: 'dream_entry' | 'project_memory';
      id: string;
      title: string;
      content: string;
    }> = [];

    // Search dream expressions
    if (keywords.length > 0) {
      const dreamResults = await this.searchDreams(keywords);
      facts.push(...dreamResults);

      const projectResults = await this.searchProjects(keywords);
      facts.push(...projectResults);
    }

    return facts;
  }

  /**
   * Extract keywords from a question
   */
  private extractKeywords(text: string): string[] {
    // Remove common words and extract meaningful terms
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
      'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should',
      'could', 'may', 'might', 'must', 'can', 'what', 'when', 'where', 'why',
      'how', 'who', 'whom', 'whose', 'this', 'that', 'these', 'those', 'am',
      'is', 'are', 'was', 'were', 'been', 'being'
    ]);

    // Split by non-alphanumeric characters and filter
    const words = text
      .toLowerCase()
      .match(/\b[a-z]{3,}\b/g) || [];

    return words.filter(word => !stopWords.has(word));
  }

  /**
   * Search dreams for relevant information
   */
  private async searchDreams(keywords: string[]): Promise<Array<{
    type: 'dream_entry';
    id: string;
    title: string;
    content: string;
  }>> {
    try {
      // Get all dreams for the user (in a real app, we'd use full-text search)
      const { data, error } = await supabase
        .from('dream_entries')
        .select('id, title, content, emotion_tags, symbols')
        .eq('user_id', this.userId);

      if (error) throw error;

      const results: Array<{
        type: 'dream_entry';
        id: string;
        title: string;
        content: string;
      }> = [];

      // For each dream, check if it contains any of the keywords
      for (const dream of data || []) {
        const content = `${dream.title} ${dream.content} ${(dream.emotion_tags || []).join(' ')} ${(dream.symbols || []).join(' ')}`.toLowerCase();

        // Check if any keyword appears in the content
        const matches = keywords.some(keyword =>
          content.includes(keyword)
        );

        if (matches) {
          results.push({
            type: 'dream_entry',
            id: dream.id,
            title: dream.title,
            content: dream.content
          });
        }
      }

      return results;
    } catch (error) {
      console.error('Error searching dreams:', error);
      return [];
    }
  }

  /**
   * Search projects for relevant information
   */
  private async searchProjects(keywords: string[]): Promise<Array<{
    type: 'project_memory';
    id: string;
    title: string;
    content: string;
  }>> {
    try {
      // Get all projects for the user
      const { data, error } = await supabase
        .from('project_memories')
        .select('id, title, description, status, tags, progress_notes, resources')
        .eq('user_id', this.userId);

      if (error) throw error;

      const results: Array<{
        type: 'project_memory';
        id: string;
        title: string;
        content: string;
      }> = [];

      // For each project, check if it contains any of the keywords
      for (const project of data || []) {
        const content = `${project.title} ${project.description} ${(project.tags || []).join(' ')} ${project.progress_notes || ''} ${project.resources || ''}`.toLowerCase();

        // Check if any keyword appears in the content
        const matches = keywords.some(keyword =>
          content.includes(keyword)
        );

        if (matches) {
          results.push({
            type: 'project_memory',
            id: project.id,
            title: project.title,
            content: project.description
          });
        }
      }

      return results;
    } catch (error) {
      console.error('Error searching projects:', error);
      return [];
    }
  }

  /**
   * Make reasonable inferences based on available data
   */
  private async makeInferences(question: string): Promise<Array<{
    type: 'dream_entry' | 'project_memory';
    id: string;
    title: string;
    content: string;
  }>> {
    // In a real implementation, this would use more sophisticated NLP
    // For now, we'll return a simple inference based on available data

    const lowerQuestion = question.toLowerCase();

    // Check for questions about dreams in general
    if (lowerQuestion.includes('dream') || lowerQuestion.includes('sleep')) {
      const { data } = await supabase
        .from('dream_entries')
        .select('id, title, content')
        .eq('user_id', this.userId)
        .limit(1);

      if (data && data.length > 0) {
        const dream = data[0];
        return [{
          type: 'dream_entry',
          id: dream.id,
          title: dream.title,
          content: `Based on the dream "${dream.title}", it appears the dreamer had experiences related to sleep and dreaming. The dream content was: "${dream.content}"`
        }];
      }
    }

    // Check for questions about projects or goals
    if (lowerQuestion.includes('goal') || lowerQuestion.includes('project') || lowerQuestion.includes('plan')) {
      const { data } = await supabase
        .from('project_memories')
        .select('id, title, description, status')
        .eq('user_id', this.userId)
        .limit(1);

      if (data && data.length > 0) {
        const project = data[0];
        return [{
          type: 'project_memory',
          id: project.id,
          title: project.title,
          content: `Based on the project "${project.title}" (status: ${project.status}), it appears the dreamer was working on: ${project.description}`
        }];
      }
    }

    // Check for questions about emotions or feelings
    if (lowerQuestion.includes('feel') || lowerQuestion.includes('emotion') || lowerQuestion.includes('happy') ||
        lowerQuestion.includes('sad') || lowerQuestion.includes('scared') || lowerQuestion.includes('afraid')) {
      const { data } = await supabase
        .from('dream_entries')
        .select('id, title, emotion_tags')
        .eq('user_id', this.userId)
        .not('emotion_tags', 'is', null)
        .limit(1);

      if (data && data.length > 0) {
        const dream = data[0];
        const emotions = dream.emotion_tags || [];
        return [{
          type: 'dream_entry',
          id: dream.id,
          title: dream.title,
          content: `Based on the dream "${dream.title}", the dreamer experienced emotions such as: ${emotions.join(', ')}`
        }];
      }
    }

    // No inferences could be made
    return [];
  }
}