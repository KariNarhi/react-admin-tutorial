import type { ReactNode } from "react";
import {
  Link,
  ListBase,
  ReferenceField,
  SimpleList,
  TextField,
  useCreatePath,
  useGetList,
} from "react-admin";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardHeader,
  Grid,
  LinearProgress,
  List as MuiList,
  ListItem,
  ListItemText,
  Skeleton,
  Typography,
} from "@mui/material";
import BookIcon from "@mui/icons-material/Book";
import PeopleIcon from "@mui/icons-material/People";
import InsightsIcon from "@mui/icons-material/Insights";
import type { Post, User } from "./types";
import { useTranslation } from "react-i18next";

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  to?: string;
}

const StatCard = ({ label, value, icon, to }: StatCardProps) => {
  const content = (
    <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Box sx={{ display: "flex", color: "primary.main", "& svg": { fontSize: 44 } }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="h3" component="p" sx={{ lineHeight: 1 }}>
          {value}
        </Typography>
        <Typography color="text.secondary">{label}</Typography>
      </Box>
    </CardContent>
  );
  return (
    <Card sx={{ height: "100%" }}>
      {to ? (
        <CardActionArea component={Link} to={to} sx={{ height: "100%" }}>
          {content}
        </CardActionArea>
      ) : (
        content
      )}
    </Card>
  );
};

const Dashboard = () => {
  const { t } = useTranslation();
  const createPath = useCreatePath();
  const { data: users, total: userTotal, isPending: usersPending } = useGetList<User>("users", {
    pagination: { page: 1, perPage: 100 },
  });
  const { data: posts, total: postTotal, isPending: postsPending } = useGetList<Post>("posts", {
    pagination: { page: 1, perPage: 100 },
  });

  const loading = <Skeleton width={60} />;
  const perUser =
    userTotal && postTotal !== undefined ? (postTotal / userTotal).toFixed(1) : undefined;

  const counts = new Map<number, number>();
  for (const post of posts ?? []) counts.set(post.userId, (counts.get(post.userId) ?? 0) + 1);
  const topAuthors = (users ?? [])
    .map((user) => ({ user, count: counts.get(Number(user.id)) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.user.name.localeCompare(b.user.name))
    .slice(0, 5);
  const maxCount = Math.max(1, ...topAuthors.map((a) => a.count));

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Card>
          <CardHeader title={t('welcomeToTheAdministration', 'Welcome to the administration')} />
          <CardContent>
            <Typography color="text.secondary">
              {t('manageThePostsAndUsersFromThe', 'Manage the posts and users from the JSONPlaceholder API. The numbers below are read live from it.')}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <StatCard
          label={t('users', 'Users')}
          icon={<PeopleIcon />}
          value={usersPending ? loading : userTotal}
          to={createPath({ resource: "users", type: "list" })}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <StatCard
          label={t('posts', 'Posts')}
          icon={<BookIcon />}
          value={postsPending ? loading : postTotal}
          to={createPath({ resource: "posts", type: "list" })}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4 }}>
        <StatCard
          label={t('postsPerUser', 'Posts per user')}
          icon={<InsightsIcon />}
          value={usersPending || postsPending ? loading : (perUser ?? "-")}
        />
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Card sx={{ height: "100%" }}>
          <CardHeader title={t('postsByUser', 'Posts by user')} />
          <CardContent>
            {usersPending || postsPending ? (
              <Skeleton variant="rounded" height={120} />
            ) : (
              <MuiList disablePadding>
                {topAuthors.map(({ user, count }) => (
                  <ListItem key={user.id} disableGutters>
                    <ListItemText
                      primary={
                        <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                          <span>{user.name}</span>
                          <strong>{count}</strong>
                        </Box>
                      }
                      secondary={
                        <LinearProgress
                          variant="determinate"
                          value={(count / maxCount) * 100}
                          aria-label={t('nameCountPosts', '{{name}}: {{count}} posts', { name: user.name, count })}
                          sx={{ mt: 1, height: 8, borderRadius: 4 }}
                        />
                      }
                      slotProps={{ secondary: { component: "div" } }}
                    />
                  </ListItem>
                ))}
              </MuiList>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Card sx={{ height: "100%" }}>
          <CardHeader title={t('latestPosts', 'Latest posts')} />
          <ListBase
            resource="posts"
            perPage={5}
            sort={{ field: "id", order: "DESC" }}
            disableSyncWithLocation
          >
            <SimpleList<Post>
              rowClick="edit"
              primaryText={(record) => record.title}
              secondaryText={(record) => (
                <ReferenceField record={record} source="userId" reference="users" link={false}>
                  <TextField source="name" />
                </ReferenceField>
              )}
            />
          </ListBase>
        </Card>
      </Grid>
    </Grid>
  );
};

export default Dashboard;
