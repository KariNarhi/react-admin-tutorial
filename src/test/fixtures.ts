import type { Post, User } from "../types";

export const users: User[] = [
  {
    id: 1,
    name: "Leanne Graham",
    email: "Sincere@april.biz",
    phone: "1-770-736-8031 x56442",
    website: "hildegard.org",
    company: { name: "Romaguera-Crona" },
  },
  {
    id: 2,
    name: "Ervin Howell",
    email: "Shanna@melissa.tv",
    phone: "010-692-6593 x09125",
    website: "anastasia.net",
    company: { name: "Deckow-Crist" },
  },
  {
    id: 3,
    name: "Clementine Bauch",
    email: "Nathan@yesenia.net",
    phone: "1-463-123-4447",
    website: "ramiro.info",
    company: { name: "Romaguera-Jacobson" },
  },
];

const titles = [
  "sunt aut facere repellat",
  "qui est esse",
  "ea molestias quasi",
  "eum et est occaecati",
  "nesciunt quas odio",
  "dolorem eum magni",
  "magnam facilis autem",
  "dolorem dolore est",
  "nesciunt iure omnis",
  "optio molestias id",
  "et ea vero quia",
  "zebra crossing ahead",
];

// 12 posts, userId cycling 1-3; exactly one post mentions "zebra"
export const posts: Post[] = titles.map((title, i) => ({
  id: i + 1,
  userId: (i % 3) + 1,
  title,
  body: `body of post ${i + 1}`,
}));
