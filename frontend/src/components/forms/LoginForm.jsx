import { useForm, Controller } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";
import {
  TextField,
  Button,
  Box,
  Typography,
  Paper,
  Avatar,
} from "@mui/material";
import { RestaurantMenu as MenuIcon } from "@mui/icons-material";
import useValidationRules from "../../hooks/useValidationRules";
import showSnackbar from "../../utils/snackbar";

const LoginForm = () => {
  const validationRules = useValidationRules();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const { login } = useAuth();

  const onSubmit = (data) => {
    const { cpf, senha } = data;
    login(cpf, senha);
    showSnackbar("Login realizado com sucesso!", "success");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#1e293b",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 4,
          maxWidth: 380,
          width: "100%",
          borderRadius: 3,
          border: "0.5px solid",
          borderColor: "divider",
        }}
      >
        {/* Logo */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Avatar
            sx={{
              width: 52,
              height: 52,
              bgcolor: "#1e293b",
              borderRadius: 2,
              mx: "auto",
              mb: 2,
            }}
          >
            <MenuIcon sx={{ fontSize: 28, color: "#f59e0b" }} />
          </Avatar>

          <Typography
            variant="h5"
            component="h1"
            sx={{ fontWeight: 500, color: "text.primary", mb: 0.5 }}
          >
            Comandas do Zé
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Faça login para acessar o sistema
          </Typography>
        </Box>

        {/* Formulário */}
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="cpf"
            control={control}
            defaultValue=""
            rules={validationRules.cpf}
            render={({ field }) => (
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mb: 0.5, display: "block", fontWeight: 500 }}
                >
                  Usuário (CPF)
                </Typography>
                <TextField
                  {...field}
                  fullWidth
                  placeholder="000.000.000-00"
                  error={!!errors.cpf}
                  helperText={errors.cpf?.message}
                />
              </Box>
            )}
          />

          <Controller
            name="senha"
            control={control}
            defaultValue=""
            rules={validationRules.senha}
            render={({ field }) => (
              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mb: 0.5, display: "block", fontWeight: 500 }}
                >
                  Senha
                </Typography>
                <TextField
                  {...field}
                  fullWidth
                  placeholder="••••••••"
                  type="password"
                  error={!!errors.senha}
                  helperText={errors.senha?.message}
                />
              </Box>
            )}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            sx={{
              py: 1.5,
              bgcolor: "#1e293b",
              fontWeight: 500,
              "&:hover": { bgcolor: "#0f172a" },
            }}
          >
            Entrar
          </Button>
        </Box>

        {/* Rodapé */}
        <Box
          sx={{
            mt: 3,
            pt: 2,
            borderTop: "0.5px solid",
            borderColor: "divider",
            textAlign: "center",
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Comandas do Zé • Sistema de gestão
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default LoginForm;