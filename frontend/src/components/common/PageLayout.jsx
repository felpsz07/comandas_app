import { Box, Typography } from "@mui/material";

const PageLayout = ({ children, title, actions, maxWidth = "lg" }) => (
  <Box
    sx={{
      width: "100%",
      maxWidth:
        maxWidth === "lg" ? 1200 : maxWidth === "md" ? 900 : maxWidth === "xl" ? "100%" : 600,
      mx: "auto",
      p: { xs: 2, sm: 3 },
    }}
  >
    {/* Cabeçalho da página */}
    <Box
      sx={{
        mb: 3,
        pb: 2,
        borderBottom: "0.5px solid",
        borderColor: "divider",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1,
      }}
    >
      <Typography variant="h5" fontWeight={500} color="text.primary">
        {title}
      </Typography>

      {actions && (
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          {actions}
        </Box>
      )}
    </Box>

    {/* Conteúdo */}
    {children}
  </Box>
);

export default PageLayout;