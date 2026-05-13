import { useForm, Controller } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";
import { TextField, Button, Box, Typography, Paper, Avatar } from "@mui/material";
import { RestaurantMenu as MenuIcon } from "@mui/icons-material";
import useValidationRules from "../../hooks/useValidationRules";
import showSnackbar from "../../utils/snackbar";

const LoginForm = () => {
  const validationRules = useValidationRules();
  const { control, handleSubmit, formState: { errors } } = useForm();
  const { login } = useAuth();

  const onSubmit = (data) => {
    login(data.cpf, data.senha);
    showSnackbar("Login realizado com sucesso!", "success");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#1a1f2e",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      {/* Logo acima do card */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 4 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            bgcolor: "#f59e0b",
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MenuIcon sx={{ color: "#1a1f2e", fontSize: 22 }} />
        </Box>
        <Box>
          <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: 16, lineHeight: 1.2 }}>
            Comandas
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>
            do Zé
          </Typography>
        </Box>
      </Box>

      {/* Card */}
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 3,
          overflow: "hidden",
          border: "0.5px solid rgba(255,255,255,0.08)",
        }}
      >
        {/* Cabeçalho do card */}
        <Box
          sx={{
            bgcolor: "#232839",
            px: 4,
            pt: 4,
            pb: 3,
            textAlign: "center",
            borderBottom: "0.5px solid rgba(255,255,255,0.06)",
          }}
        >
          <Typography sx={{ color: "#fff", fontWeight: 600, fontSize: 20, mb: 0.5 }}>
            Bem-vindo de volta
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
            Entre com suas credenciais para continuar
          </Typography>
        </Box>

        {/* Formulário */}
        <Box sx={{ bgcolor: "#1e2435", px: 4, py: 4 }}>
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Controller
              name="cpf"
              control={control}
              defaultValue=""
              rules={validationRules.cpf}
              render={({ field }) => (
                <Box sx={{ mb: 2.5 }}>
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: "rgba(255,255,255,0.6)",
                      mb: 0.75,
                      display: "block",
                    }}
                  >
                    Usuário (CPF)
                  </Typography>
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="000.000.000-00"
                    error={!!errors.cpf}
                    helperText={errors.cpf?.message}
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        bgcolor: "rgba(255,255,255,0.04)",
                        borderRadius: 2,
                        "& fieldset": { borderColor: "rgba(255,255,255,0.1)" },
                        "&:hover fieldset": { borderColor: "rgba(255,255,255,0.2)" },
                        "&.Mui-focused fieldset": { borderColor: "#f59e0b" },
                        "& input": { color: "#fff", fontSize: 14 },
                        "& input::placeholder": { color: "rgba(255,255,255,0.25)" },
                      },
                      "& .MuiFormHelperText-root": { color: "#ef4444" },
                    }}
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
                    sx={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: "rgba(255,255,255,0.6)",
                      mb: 0.75,
                      display: "block",
                    }}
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
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        bgcolor: "rgba(255,255,255,0.04)",
                        borderRadius: 2,
                        "& fieldset": { borderColor: "rgba(255,255,255,0.1)" },
                        "&:hover fieldset": { borderColor: "rgba(255,255,255,0.2)" },
                        "&.Mui-focused fieldset": { borderColor: "#f59e0b" },
                        "& input": { color: "#fff", fontSize: 14 },
                        "& input::placeholder": { color: "rgba(255,255,255,0.25)" },
                      },
                      "& .MuiFormHelperText-root": { color: "#ef4444" },
                    }}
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
                bgcolor: "#f59e0b",
                color: "#1a1f2e",
                fontWeight: 700,
                fontSize: 14,
                borderRadius: 2,
                "&:hover": { bgcolor: "#fbbf24" },
              }}
            >
              Entrar
            </Button>
          </Box>

          {/* Rodapé */}
          <Box
            sx={{
              mt: 3,
              pt: 2.5,
              borderTop: "0.5px solid rgba(255,255,255,0.06)",
              textAlign: "center",
            }}
          >
            <Typography sx={{ fontSize: 12, color: "rgba(255,255,255,0.2)" }}>
              Comandas do Zé • Sistema de gestão
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default LoginForm;