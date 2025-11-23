export interface UserType {
  id: number;
  username: string;
  full_name: string;
  photo_profile: string;
}
export interface ThreadType {
  replies_count(replies_count: any): number;
  id: number;
  content: string;
  image: string;
  number_of_replies: number;
  created_at: string;
  created_by: number;
  updated_at: string;
  updated_by: number;
  user: UserType;
  likes: number;
  replies: number;
  isLiked?: boolean;
}
export interface CreateThreadParams {
    content: string
    image?: File | null
}