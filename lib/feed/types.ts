export type FeedPost = {
  id: string;
  author_id: string;
  body: string | null;
  images: string[];
  created_at: string;
  author?: { full_name: string | null; avatar_url: string | null; role: string } | null;
  like_count: number;
  comment_count: number;
  liked_by_me: boolean;
};

export type FeedComment = {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author?: { full_name: string | null; avatar_url: string | null } | null;
};

export type MemberDirItem = {
  id: string;
  full_name: string | null;
  username: string | null;
  email: string;
  role: string;
  avatar_url: string | null;
  bio: string | null;
  phone: string | null;
  facebook_url: string | null;
  zalo_url: string | null;
  position_id: string | null;
  position_name: string | null;
  is_active: boolean;
  can_manage_tasks: boolean;
};

export type MemberProfile = {
  id: string;
  full_name: string | null;
  username: string | null;
  email: string;
  role: string;
  avatar_url: string | null;
  bio: string | null;
  phone: string | null;
  facebook_url: string | null;
  zalo_url: string | null;
  position_id: string | null;
  position_name: string | null;
  is_active: boolean;
  total_points: number;
  total_medals: number;
};
