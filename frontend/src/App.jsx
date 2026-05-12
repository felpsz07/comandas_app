import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider, CssBaseline, Box } from "@mui/material";
import { theme } from "./theme";
import Navbar from "./components/common/Navbar";
import AppRoutes from "./routes/Router";
import SnackbarGlobal from "./components/common/Snackbar";

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <Navbar />
          <SnackbarGlobal />
          <Box sx={{ width: "100%", minHeight: "100vh", bgcolor: "background.default" }}>
            <AppRoutes />
          </Box>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;