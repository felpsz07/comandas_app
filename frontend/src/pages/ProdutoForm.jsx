import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  TextField, Button, Box, Typography, Paper, CircularProgress
} from '@mui/material';
import { PhotoCamera as PhotoCameraIcon, ArrowBack } from '@mui/icons-material';
import PageLayout from "../components/common/PageLayout";
import { useValidationRules } from '../hooks/useValidationRules';
import { produtoService } from '../services/produtoService';
import showSnackbar from '../utils/snackbar';

const ProdutoForm = () => {
  const { id, opr } = useParams();
  const navigate = useNavigate();

  const { control, handleSubmit, formState: { errors, dirtyFields }, reset } = useForm();

  const [foto, setFoto] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const validationRules = useValidationRules();
  const isReadOnly = opr === 'view';
  const title = opr === 'view'
    ? `Visualizar Produto: ${id}`
    : id
      ? `Editar Produto: ${id}`
      : 'Novo Produto';

  const resizeImage = (file, maxWidth = 100, maxHeight = 100, quality = 0.7) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => {
          resolve(new File([blob], file.name, { type: file.type, lastModified: Date.now() }));
        }, file.type, quality);
      };
      img.src = URL.createObjectURL(file);
    });
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      try {
        const resizedFile = await resizeImage(file);
        setFoto(resizedFile);
        setFotoPreview(URL.createObjectURL(resizedFile));
      } catch {
        showSnackbar('Erro ao redimensionar a imagem.', 'error');
      }
    } else {
      setFoto(null);
      setFotoPreview(null);
    }
  };

  const handleCancel = () => navigate('/produtos');

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      if (foto instanceof File) {
        try {
          data.foto = await fileToBase64(foto);
        } catch {
          showSnackbar('Erro ao processar a foto', 'error');
          return;
        }
      } else if (!id) {
        data.foto = '';
      }

      let retorno;

      if (id) {
        const changedData = {};
        Object.keys(dirtyFields).forEach(key => {
          if (dirtyFields[key]) changedData[key] = data[key];
        });

        if (foto instanceof File) changedData.foto = data.foto;

        if (Object.keys(changedData).length === 0) {
          showSnackbar('Nenhuma alteração detectada', 'info');
          return;
        }

        retorno = await produtoService.update(id, changedData);
        showSnackbar('Produto atualizado com sucesso!', 'success');
      } else {
        retorno = await produtoService.create(data);
        showSnackbar('Produto criado com sucesso!', 'success');
      }

      if (!retorno?.id) throw new Error(retorno?.detail || 'Erro ao salvar produto.');

      navigate('/produtos');
    } catch (error) {
      showSnackbar(error.apiMessage || 'Erro ao salvar produto', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadProduto = async () => {
      if (id) {
        try {
          setLoadingData(true);
          const data = await produtoService.getById(id);
          reset(data);
          if (data.foto) {
            setFoto(data.foto);
            setFotoPreview(data.foto);
          }
        } catch {
          showSnackbar('Erro ao carregar produto', 'error');
          navigate('/produtos');
        } finally {
          setLoadingData(false);
        }
      } else {
        setLoadingData(false);
      }
    };
    loadProduto();
  }, [id, navigate, reset]);

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      fontSize: 14,
      "&.Mui-focused fieldset": { borderColor: "#1a1f2e" },
    },
    "& .MuiInputLabel-root.Mui-focused": { color: "#1a1f2e" },
  };

  return (
    <PageLayout title={title}>
      <Box sx={{ maxWidth: 600 }}>
        <Paper elevation={0} sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>

          {/* Cabeçalho */}
          <Box sx={{ px: 3, py: 2, borderBottom: "0.5px solid #f1f5f9", bgcolor: "#f8fafc" }}>
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#1e293b" }}>
              Informações do produto
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 0.25 }}>
              {isReadOnly
                ? 'Todos os campos estão em modo somente leitura.'
                : id
                  ? 'Edite os dados do produto abaixo.'
                  : 'Preencha os dados abaixo para cadastrar um novo produto.'}
            </Typography>
          </Box>

          {/* Conteúdo */}
          {loadingData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress sx={{ color: "#1a1f2e" }} />
            </Box>
          ) : (
            <Box
              component="form"
              onSubmit={handleSubmit(onSubmit)}
              sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}
            >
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
                      disabled={isReadOnly}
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
                      disabled={isReadOnly}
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
                      disabled={isReadOnly}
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
              {!isReadOnly && (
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
                      {id ? 'Clique para alterar a foto' : 'Clique para selecionar uma imagem'}
                    </Box>
                  </label>
                </Box>
              )}

              {/* Preview da foto */}
              {fotoPreview ? (
                <Box sx={{ mt: 1 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                    Preview
                  </Typography>
                  <img
                    src={fotoPreview}
                    alt="Preview"
                    style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8, border: "0.5px solid #e2e8f0" }}
                  />
                </Box>
              ) : (
                <Box sx={{ color: "#94a3b8", fontSize: 12 }}>Sem foto</Box>
              )}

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
                  disabled={loading}
                  sx={{
                    color: "#64748b",
                    borderRadius: 2,
                    px: 2.5,
                    "&:hover": { bgcolor: "#f1f5f9" },
                  }}
                >
                  Cancelar
                </Button>

                {!isReadOnly && (
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    sx={{
                      bgcolor: "#1a1f2e",
                      borderRadius: 2,
                      px: 2.5,
                      fontWeight: 600,
                      "&:hover": { bgcolor: "#f59e0b", color: "#1a1f2e" },
                    }}
                  >
                    {loading ? 'Salvando...' : id ? 'Atualizar produto' : 'Cadastrar produto'}
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Paper>
      </Box>
    </PageLayout>
  );
};

export default ProdutoForm;