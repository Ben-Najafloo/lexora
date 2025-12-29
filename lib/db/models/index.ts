// lib/db/models/index.ts
export { default as User } from './User';
export { default as Word } from './Word';
export { default as UserProgress } from './UserProgress';
export { default as StudySession } from './StudySession';
export { default as Deck } from './Deck';

export type { IUser } from './User';
export type { IWord } from './Word';
export type { IUserProgress, IReviewHistory } from './UserProgress';
export type { IStudySession, IWordReview } from './StudySession';
export type { IDeck } from './Deck';