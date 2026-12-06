import { List, DataTable, EmailField } from "react-admin";
import MyUrlField from "./MyUrlField";
import type { User } from "./types";

export const UserList = () => (
  <List>
    <DataTable<User>>
      <DataTable.Col source="id" />
      <DataTable.Col source="name" />
      <DataTable.Col source="email" field={EmailField} />
      <DataTable.Col source="phone" cellSx={() => ({ whiteSpace: "nowrap" })} />
      <DataTable.Col source="website" cellSx={() => ({ whiteSpace: "nowrap" })}>
        <MyUrlField source="website" />
      </DataTable.Col>
      <DataTable.Col source="company.name" />
    </DataTable>
  </List>
);
