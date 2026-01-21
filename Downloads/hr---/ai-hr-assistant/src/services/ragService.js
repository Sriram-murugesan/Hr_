import apiClient from "./apiClient";

const ragService = {
  /**
   * Send a question to RAG / LLM backend
   * @param {string} question - user question
   * @returns {Promise<{answer: string, sources?: Array}>}
   */
  async query(question) {
    try {
      const response = await apiClient.post("/rag/query", {
        question
      });

      return {
        answer: response?.answer ?? "I'm not sure how to answer that.",
        sources: response?.sources ?? []
      };
    } catch (error) {
      console.error("RAG query failed", error);

      // Safe fallback response
      return {
        answer:
          "Sorry, I couldn't get an answer right now. Please try again later.",
        sources: []
      };
    }
  }
};

export default ragService;
