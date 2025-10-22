export interface Decoreba {
  id: string;
  text: string;
  imageUrl: string;
  subject: string; // Novo campo para a matéria
  reviewInterval: {
    value: number;
    unit: 'hours' | 'days';
  };
  lastReviewed: number; // Timestamp (ms) da última revisão
  nextReview: number; // Timestamp (ms) da próxima revisão agendada
}