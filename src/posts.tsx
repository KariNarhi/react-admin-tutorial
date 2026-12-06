import {
  List,
  SimpleList,
  DataTable,
  TextField,
  ReferenceField,
  ReferenceInput,
  TextInput,
  SelectInput,
  SimpleForm,
  Edit,
  EditButton,
  Create,
  useRecordContext,
} from "react-admin";
import { useMediaQuery } from "@mui/material";
import type { Theme } from "@mui/material";
import type { Post } from "./types";
import { useTranslation } from "react-i18next";

const postFilters = [
  <TextInput key="q" source="q" alwaysOn />,
  <ReferenceInput key="userId" source="userId" reference="users">
    <SelectInput optionText="name" />
  </ReferenceInput>,
];

export const PostList = () => {
  const isSmall = useMediaQuery<Theme>((theme) => theme.breakpoints.down("sm"));
  return (
    <List filters={postFilters}>
      {isSmall ? (
        <SimpleList<Post>
          primaryText={(record) => record.title}
          secondaryText={(record) => record.body}
        />
      ) : (
        <DataTable<Post>>
          <DataTable.Col source="id" />
          <DataTable.Col source="userId">
            <ReferenceField source="userId" reference="users">
              <TextField source="name" />
            </ReferenceField>
          </DataTable.Col>
          <DataTable.Col source="title" />
          <DataTable.Col source="body" />
          <DataTable.Col>
            <EditButton />
          </DataTable.Col>
        </DataTable>
      )}
    </List>
  );
};

const PostTitle = () => {
  const { t } = useTranslation();
  const record = useRecordContext<Post>();
  return <span>{t("post", "Post")} {record ? `"${record.title}"` : ""}</span>;
};

export const PostEdit = () => (
  <Edit title={<PostTitle />}>
    <SimpleForm>
      <TextInput readOnly source="id" />
      <ReferenceInput source="userId" reference="users">
        <SelectInput optionText="name" />
      </ReferenceInput>
      <TextInput source="title" />
      <TextInput multiline source="body" />
    </SimpleForm>
  </Edit>
);

export const PostCreate = () => (
  <Create redirect="list">
    <SimpleForm>
      <ReferenceInput source="userId" reference="users">
        <SelectInput optionText="name" />
      </ReferenceInput>
      <TextInput source="title" />
      <TextInput multiline source="body" />
    </SimpleForm>
  </Create>
);
