export type SubjectItem = {
  name: string;
  slug: string;
  description: string;
  category: string;
};

export type AreaItem = {
  name: string;
  slug: string;
  hot: boolean;
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type TutorItem = {
  id: string;
  name: string;
  subject: string;
  board: string;
  exp: string;
  area: string;
  rating: number;
  mode: string;
  verified: boolean;
};

export type ReviewItem = {
  name: string;
  role: string;
  text: string;
};
