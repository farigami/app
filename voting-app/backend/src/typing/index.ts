export interface Idea {
  id: number;
  title: string;
  description: string;
  votes: number;
}

export interface VoteParams {
  ideaId: string;
}
