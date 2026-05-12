import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Tooltip,
  Avatar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from "@mui/material";

import {
  Dashboard,
  People,
  Group,
  RestaurantMenu,
  Receipt,
  PointOfSale,
  Logout,
  AccountCircle,
  Menu as MenuIcon,
} from "@mui/icons-material";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const handleLogout = () => logout();

  const menuItems = [
    { label: "Dashboard", icon: <Dashboard />, path: "/home" },
    { label: "Funcionários", icon: <People />, path: "/funcionarios" },
    { label: "Clientes", icon: <Group />, path: "/clientes" },
    { label: "Produtos", icon: <RestaurantMenu />, path: "/produtos" },
    { label: "Comandas", icon: <Receipt />, path: "/comandas" },
    { label: "Caixa", icon: <PointOfSale />, path: "/caixa" },
  ];

  const handleDrawerToggle = () => setMobileDrawerOpen(!mobileDrawerOpen);

  const isActive = (path) => location.pathname === path;

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: "left", width: 250 }}>
      <Box sx={{ p: 2, borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
        <Typography variant="h6" sx={{ color: "primary.main", fontWeight: 600 }}>
          Menu
        </Typography>
      </Box>

      <List>
        {menuItems.map((item) => (
          <ListItem
            key={item.path}
            onClick={() => navigate(item.path)}
            sx={{
              color: isActive(item.path) ? "#f59e0b" : "inherit",
              "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.08)" },
            }}
          >
            <ListItemIcon
              sx={{ color: isActive(item.path) ? "#f59e0b" : "inherit" }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItem>
        ))}
      </List>

      <Divider />

      <List>
        <ListItem
          onClick={handleLogout}
          sx={{ "&:hover": { backgroundColor: "rgba(239, 68, 68, 0.08)" } }}
        >
          <ListItemIcon sx={{ color: "error.main" }}>
            <Logout />
          </ListItemIcon>
          <ListItemText primary="Sair" sx={{ color: "error.main" }} />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <AppBar position="sticky" elevation={0} sx={{ borderBottom: "0.5px solid rgba(255,255,255,0.08)" }}>
      <Toolbar sx={{ minHeight: 56, px: { xs: 1, sm: 2 } }}>
        {/* Logo */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mr: 3 }}>
          <RestaurantMenu sx={{ color: "#f59e0b", fontSize: "1.6rem" }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: "#f59e0b",
              display: { xs: "none", sm: "block" },
              fontSize: "1rem",
              lineHeight: 1.2,
            }}
          >
            Comandas<br />
            <Box component="span" sx={{ color: "#f59e0b" }}>do Zé</Box>
          </Typography>
        </Box>

        {/* Divisor vertical */}
        {isAuthenticated && (
          <Box
            sx={{
              width: "1px",
              height: 28,
              bgcolor: "rgba(255,255,255,0.12)",
              mr: 2,
              display: { xs: "none", sm: "block" },
            }}
          />
        )}

        {isAuthenticated && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
            {/* Links Desktop */}
            <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 0.5, flex: 1 }}>
              {menuItems.map((item) => (
                <Button
                  key={item.path}
                  color="inherit"
                  onClick={() => navigate(item.path)}
                  sx={{
                    px: 1.5,
                    py: 0.75,
                    borderRadius: 1.5,
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    minWidth: "auto",
                    color: isActive(item.path)
                      ? "#f59e0b"
                      : "rgba(255,255,255,0.7)",
                    "&:hover": {
                      backgroundColor: "rgba(255,255,255,0.08)",
                      color: "#fff",
                    },
                  }}
                >
                  {item.icon}
                  <Typography variant="body2" sx={{ ml: 0.5 }}>
                    {item.label}
                  </Typography>
                </Button>
              ))}
            </Box>

            {/* Ações Desktop */}
            <Box
              sx={{
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                gap: 1,
                ml: "auto",
              }}
            >
              <Tooltip title="Perfil" arrow>
                <IconButton color="inherit" size="small">
                  <Avatar sx={{ width: 32, height: 32, bgcolor: "#f59e0b", fontSize: 13, fontWeight: 700 }}>
                    FE
                  </Avatar>
                </IconButton>
              </Tooltip>

              <Tooltip title="Sair" arrow>
                <IconButton
                  color="inherit"
                  onClick={handleLogout}
                  size="small"
                  sx={{ "&:hover": { backgroundColor: "rgba(239, 68, 68, 0.1)" } }}
                >
                  <Logout fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Ações Mobile */}
            <Box
              sx={{
                display: { xs: "flex", sm: "none" },
                alignItems: "center",
                gap: 1,
                ml: "auto",
              }}
            >
              <Avatar sx={{ width: 32, height: 32, bgcolor: "#f59e0b", fontSize: 13, fontWeight: 700 }}>
                FE
              </Avatar>
              <IconButton color="inherit" onClick={handleDrawerToggle}>
                <MenuIcon />
              </IconButton>
            </Box>
          </Box>
        )}
      </Toolbar>

      {/* Drawer Mobile */}
      <Drawer
        variant="temporary"
        open={mobileDrawerOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", sm: "none" },
          "& .MuiDrawer-paper": { boxSizing: "border-box", width: 250 },
        }}
      >
        {drawer}
      </Drawer>
    </AppBar>
  );
};

export default Navbar;