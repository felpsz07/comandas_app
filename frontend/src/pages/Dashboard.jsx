import { Typography, Box, Avatar, Paper } from "@mui/material";
import { ClipboardList, TrendingUp, Users, Package } from "lucide-react";
import PageLayout from "../components/common/PageLayout";

const StatCard = ({ icon: Icon, label, value, sub, subColor = "success.main" }) => (
  <Paper
    elevation={1}
    sx={{ p: 2, borderRadius: 2, flex: 1, minWidth: 160 }}
  >
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
      <Icon size={16} color="#64748b" />
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Box>
    <Typography variant="h5" fontWeight={500}>
      {value}
    </Typography>
    {sub && (
      <Typography
        variant="caption"
        sx={{ color: subColor, mt: 0.5, display: "block" }}
      >
        {sub}
      </Typography>
    )}
  </Paper>
);

const Dashboard = () => (
  <PageLayout title="Dashboard" maxWidth="xl">
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 2,
        border: "0.5px solid",
        borderColor: "divider",
        display: "flex",
        alignItems: "center",
        gap: 3,
        flexWrap: "wrap",
      }}
    >
      <Avatar
        src="/src/assets/Felipe.jpeg"
        sx={{ width: 56, height: 56, border: "3px solid #f59e0b" }}
      />
      <Box>
        <Typography variant="h6" fontWeight={500}>
          Bem-vindo, Felipe!
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Sistema desenvolvido por Felipe
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </Typography>
      </Box>
    </Paper>
  </PageLayout>
);

export default Dashboard;