export interface UserType {
  id: number;
  username: string;
  full_name: string;
  photo_profile: string;
}
export interface ReplyType {
  id: number;
  content: string;
  image: string;
  number_of_replies: number;
  created_at: string;
  user: UserType;
}

export interface CreateThreadParams {
    content: string
    image?: File | null
}