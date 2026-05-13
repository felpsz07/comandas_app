import {
  Box, Typography, List, ListItem, ListItemIcon,
  ListItemText, Divider, Avatar, Tooltip, IconButton,
  Drawer
} from "@mui/material";

import {
  Dashboard, People, Group, RestaurantMenu,
  Receipt, PointOfSale, Logout, Menu as MenuIcon
} from "@mui/icons-material";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";

const SIDEBAR_WIDTH = 220;

const menuItems = [
  { label: "Dashboard",    icon: <Dashboard />,      path: "/home" },
  { label: "Produtos",     icon: <RestaurantMenu />, path: "/produtos" },
  { label: "Clientes",     icon: <Group />,          path: "/clientes" },
  { label: "Funcionários", icon: <People />,         path: "/funcionarios" },
  { label: "Comandas",     icon: <Receipt />,        path: "/comandas" },
  { label: "Caixa",        icon: <PointOfSale />,    path: "/caixa" },
];

const SidebarContent = ({ onNavigate, onLogout, location }) => {
  const isActive = (path) => location.pathname === path;

  return (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        height: "100vh",
        bgcolor: "#1a1f2e",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          px: 2,
          py: 2.5,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            bgcolor: "#f59e0b",
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <RestaurantMenu sx={{ color: "#1a1f2e", fontSize: 20 }} />
        </Box>
        <Box>
          <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>
            Comandas
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>
            do Zé
          </Typography>
        </Box>
      </Box>

      {/* Nav */}
      <List sx={{ flex: 1, px: 1, py: 1.5, display: "flex", flexDirection: "column", gap: 0.25 }}>
        {menuItems.map((item) => (
          <ListItem
            key={item.path}
            onClick={() => onNavigate(item.path)}
            sx={{
              borderRadius: 2,
              px: 1.5,
              py: 1,
              cursor: "pointer",
              bgcolor: isActive(item.path) ? "#f59e0b" : "transparent",
              "&:hover": {
                bgcolor: isActive(item.path)
                  ? "#f59e0b"
                  : "rgba(255,255,255,0.06)",
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: isActive(item.path) ? "#1a1f2e" : "rgba(255,255,255,0.5)",
                minWidth: 36,
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{
                fontSize: 13,
                fontWeight: isActive(item.path) ? 600 : 400,
                color: isActive(item.path) ? "#1a1f2e" : "rgba(255,255,255,0.7)",
              }}
            />
          </ListItem>
        ))}
      </List>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.06)" }} />

      {/* Usuário + logout */}
      <Box sx={{ px: 1, py: 1.5 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 1.5,
            py: 1,
            borderRadius: 2,
            "&:hover": { bgcolor: "rgba(255,255,255,0.06)" },
          }}
        >
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: "#f59e0b",
              color: "#1a1f2e",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            FE
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ color: "#fff", fontSize: 12, fontWeight: 500 }}>
              Felipe
            </Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 10 }}>
              Administrador
            </Typography>
          </Box>
          <Tooltip title="Sair" arrow>
            <IconButton
              onClick={onLogout}
              size="small"
              sx={{
                color: "rgba(255,255,255,0.3)",
                "&:hover": { color: "#ef4444", bgcolor: "rgba(239,68,68,0.1)" },
              }}
            >
              <Logout fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
};

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isAuthenticated) return null;

  const handleNavigate = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Botão mobile */}
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          position: "fixed",
          top: 12,
          left: 12,
          zIndex: 200,
        }}
      >
        <IconButton
          onClick={() => setMobileOpen(true)}
          sx={{ bgcolor: "#1a1f2e", color: "#fff", "&:hover": { bgcolor: "#334155" } }}
        >
          <MenuIcon />
        </IconButton>
      </Box>

      {/* Sidebar desktop */}
      <Box sx={{ display: { xs: "none", md: "block" }, width: SIDEBAR_WIDTH, flexShrink: 0 }}>
        <SidebarContent
          onNavigate={handleNavigate}
          onLogout={logout}
          location={location}
        />
      </Box>

      {/* Drawer mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        disableEnforceFocus
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: SIDEBAR_WIDTH, border: "none" },
        }}
      >
        <SidebarContent
          onNavigate={handleNavigate}
          onLogout={logout}
          location={location}
        />
      </Drawer>
    </>
  );
};

export default Sidebar;