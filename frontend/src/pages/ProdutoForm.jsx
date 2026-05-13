import { useForm, Controller } from 'react-hook-form';
import { TextField, Button, Box, Typography, Paper } from '@mui/material';
import { PhotoCamera as PhotoCameraIcon, ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PageLayout from "../components/common/PageLayout";
import { useValidationRules } from '../hooks/useValidationRules';

const ProdutoForm = () => {
  const { control, handleSubmit, formState: { errors } } = useForm();
  const validationRules = useValidationRules();
  const navigate = useNavigate();

  const onSubmit = (data) => console.log("Dados do produto:", data);
  const handleCancel = () => navigate('/produtos');
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) console.log("Arquivo:", file);
  };

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      fontSize: 14,
      "&.Mui-focused fieldset": { borderColor: "#1a1f2e" },
    },
    "& .MuiInputLabel-root.Mui-focused": { color: "#1a1f2e" },
  };

  return (
    <PageLayout title="Novo Produto">
      <Box sx={{ maxWidth: 600 }}>
        <Paper
          elevation={0}
          sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}
        >
          {/* Cabeçalho do form */}
          <Box sx={{ px: 3, py: 2, borderBottom: "0.5px solid #f1f5f9", bgcolor: "#f8fafc" }}>
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#1e293b" }}>
              Informações do produto
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 0.25 }}>
              Preencha os dados abaixo para cadastrar um novo produto
            </Typography>
          </Box>

          {/* Campos */}
          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
            <Controller
              name="nome"
              control={control}
              defaultValue=""
              rules={validationRules.nome}
              render={({ field }) => (
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                    Nome do produto
                  </Typography>
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="Ex: Hambúrguer Clássico"
                    error={!!errors.nome}
                    helperText={errors.nome?.message}
                    sx={fieldSx}
                  />
                </Box>
              )}
            />

            <Controller
              name="descricao"
              control={control}
              defaultValue=""
              rules={validationRules.descricao}
              render={({ field }) => (
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                    Descrição
                  </Typography>
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="Ex: Pão, carne, alface, tomate, queijo"
                    multiline
                    rows={3}
                    error={!!errors.descricao}
                    helperText={errors.descricao?.message}
                    sx={fieldSx}
                  />
                </Box>
              )}
            />

            <Controller
              name="valor_unitario"
              control={control}
              defaultValue=""
              rules={validationRules.valor_unitario}
              render={({ field }) => (
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                    Valor unitário (R$)
                  </Typography>
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="0,00"
                    type="number"
                    slotProps={{ htmlInput: { step: "0.01", min: "0" } }}
                    error={!!errors.valor_unitario}
                    helperText={errors.valor_unitario?.message}
                    sx={fieldSx}
                  />
                </Box>
              )}
            />

            {/* Upload de foto */}
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                Foto do produto
              </Typography>
              <input
                id="foto-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="foto-upload">
                <Box
                  component="span"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    border: "0.5px dashed #cbd5e1",
                    borderRadius: 2,
                    py: 2.5,
                    cursor: "pointer",
                    color: "#94a3b8",
                    fontSize: 13,
                    bgcolor: "#f8fafc",
                    transition: "all 0.15s",
                    "&:hover": { borderColor: "#1a1f2e", color: "#1a1f2e", bgcolor: "#f1f5f9" },
                  }}
                >
                  <PhotoCameraIcon sx={{ fontSize: 18 }} />
                  Clique para selecionar uma imagem
                </Box>
              </label>
            </Box>

            {/* Botões */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 1.5,
                pt: 1,
                mt: 1,
                borderTop: "0.5px solid #f1f5f9",
              }}
            >
              <Button
                onClick={handleCancel}
                startIcon={<ArrowBack />}
                sx={{
                  color: "#64748b",
                  borderRadius: 2,
                  px: 2.5,
                  "&:hover": { bgcolor: "#f1f5f9" },
                }}
              >
                Cancelar
              </Button>

              <Button
                type="submit"
                variant="contained"
                sx={{
                  bgcolor: "#1a1f2e",
                  borderRadius: 2,
                  px: 2.5,
                  fontWeight: 600,
                  "&:hover": { bgcolor: "#f59e0b", color: "#1a1f2e" },
                }}
              >
                Cadastrar produto
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </PageLayout>
  );
};

export default ProdutoForm;