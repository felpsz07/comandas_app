import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider, CssBaseline, Box } from "@mui/material";
import { theme } from "./theme";
import Sidebar from "./components/common/Sidebar";
import AppRoutes from "./routes/Router";
import SnackbarGlobal from "./components/common/Snackbar";

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f8fafc" }}>
            <Sidebar />
            <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
              <SnackbarGlobal />
              <AppRoutes />
            </Box>
          </Box>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;