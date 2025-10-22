export interface Decoreba {
  id: string;
  text: string;
  imageUrl: string;
  reviewInterval: {
    value: number;
    unit: 'hours' | 'days';
  };
  lastReviewed: number; // Timestamp (ms) da última revisão
  nextReview: number; // Timestamp (ms) da próxima revisão agendada
}