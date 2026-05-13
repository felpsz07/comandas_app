import { Typography, Box, Avatar, Paper } from "@mui/material";
import { ClipboardList, TrendingUp, Users, Package } from "lucide-react";
import PageLayout from "../components/common/PageLayout";

const StatCard = ({ icon: Icon, label, value, sub, subColor = "#10b981" }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2,
      borderRadius: 2,
      border: "0.5px solid #e2e8f0",
      bgcolor: "#fff",
      flex: 1,
      minWidth: 140,
    }}
  >
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
      <Icon size={15} color="#94a3b8" />
      <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>{label}</Typography>
    </Box>
    <Typography sx={{ fontSize: 24, fontWeight: 600, color: "#1e293b", mb: 0.5 }}>
      {value}
    </Typography>
    {sub && (
      <Typography sx={{ fontSize: 11, color: subColor }}>{sub}</Typography>
    )}
  </Paper>
);

const Dashboard = () => (
  <PageLayout title="Dashboard">

    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 2,
        border: "0.5px solid #e2e8f0",
        bgcolor: "#fff",
        display: "flex",
        alignItems: "center",
        gap: 2,
      }}
    >
      <Avatar
        src="/src/assets/Felipe.jpeg"
        sx={{ width: 150, height: 150, border: "2px solid #f59e0b" }}
      />
      <Box>
        <Typography sx={{ fontWeight: 1000, fontSize: 15, color: "#1e293b" }}>
          Bem-vindo!
        </Typography>
        <Typography sx={{ fontSize: 13, color: "#94a3b8" }}>
          Sistema desenvolvido por Felipe
        </Typography>
        <Typography sx={{ fontSize: 13, color: "#94a3b8" }}>
          {new Date().toLocaleDateString("pt-BR", {
            weekday: "long", year: "numeric", month: "long", day: "numeric",
          })}
        </Typography>
      </Box>
    </Paper>
  </PageLayout>
);

export default Dashboard;