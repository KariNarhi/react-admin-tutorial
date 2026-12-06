import type { RaRecord } from "react-admin";

export interface Post extends RaRecord {
  userId: number;
  title: string;
  body: string;
}

export interface User extends RaRecord {
  name: string;
  email: string;
  phone: string;
  website: string;
  company: { name: string };
}
