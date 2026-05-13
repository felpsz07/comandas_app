import { Box, Typography } from "@mui/material";

const PageLayout = ({ children, title, actions }) => (
  <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
    {/* Topbar */}
    <Box
      sx={{
        height: 52,
        bgcolor: "#fff",
        borderBottom: "0.5px solid #e2e8f0",
        px: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 500, fontSize: 16, color: "#1e293b" }}>
        {title}
      </Typography>
      {actions && (
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          {actions}
        </Box>
      )}
    </Box>

    {/* Conteúdo */}
    <Box sx={{ flex: 1, p: 3, bgcolor: "#f8fafc" }}>
      {children}
    </Box>
  </Box>
);

export default PageLayout;