import { useRecordContext } from "react-admin";
import { Link } from "@mui/material";
import LaunchIcon from "@mui/icons-material/Launch";
import type { User } from "./types";

type StringKeys<T> = {
  [K in keyof T]: T[K] extends string ? K : never;
}[keyof T] &
  string;

const hasScheme = /^[a-z][a-z0-9+.-]*:/i;

const MyUrlField = ({ source }: { source: StringKeys<User> }) => {
  const record = useRecordContext<User>();
  const value = record?.[source];
  if (!value) return null;
  const href = hasScheme.test(value) ? value : `https://${value}`;
  return (
    <Link href={href} target="_blank" rel="noopener" underline="none"
      sx={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}
    >
      {value}
      <LaunchIcon sx={{ width: "0.5em", paddingLeft: "2px" }} />
    </Link>
  );
};

export default MyUrlField;
