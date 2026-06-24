import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  TextField, Button, Box, Typography, Paper, CircularProgress
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import PageLayout from "../components/common/PageLayout";
import { useValidationRules } from '../hooks/useValidationRules';
import comandaService from '../services/comandaService';
import showSnackbar from '../utils/snackbar';
import { useAuth } from '../context/AuthContext';
import ComandaValidator, { useComandaValidation } from '../components/common/ComandaValidator';

const ComandaForm = () => {
  // Hooks de navegação e parâmetros
  const { id, opr } = useParams();
  const navigate = useNavigate();

  // Hook de autenticação
  const { user } = useAuth();

  // Hook de formulário
  const {
    control,
    handleSubmit,
    formState: { errors, dirtyFields },
    reset,
  } = useForm({
    defaultValues: {
      comanda: '',
      data_hora: new Date().toISOString().slice(0, 16),
      cliente_id: '',
      funcionario_id: user?.id || '',
    },
  });

  // Estados do componente
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  // Configurações e validações
  const validationRules = useValidationRules();
  const isReadOnly = opr === 'view';
  const isNovaComanda = !id || id === 'new';
  const title = opr === 'view'
    ? `Visualizar Comanda: ${id}`
    : id
      ? `Editar Comanda: ${id}`
      : 'Nova Comanda';

  // Hook de validação de comanda em uso
  const { dialog: comandaDialog, validateComanda, closeDialog, clearField } = useComandaValidation(comandaService, id);

  // ── Diálogo de comanda em uso ──
  const handleDialogCancel = () => {
    closeDialog();
    clearField();
    reset(prev => ({ ...prev, comanda: '' }));
  };

  const handleDialogView = (comanda) => {
    closeDialog();
    navigate(`/comanda/view/${comanda.id}`);
  };

  const handleDialogEdit = (comanda) => {
    closeDialog();
    navigate(`/comanda/edit/${comanda.id}`);
  };

  const handleCancel = () => navigate('/comandas');

  // ── Carregar dados da comanda para edição/visualização ──
  useEffect(() => {
    const loadComanda = async () => {
      if (id && id !== 'new') {
        try {
          const data = await comandaService.getById(id);
          // Formatar data e hora para o formato do input datetime-local
          if (data.data_hora) {
            data.data_hora = new Date(data.data_hora).toISOString().slice(0, 16);
          }
          reset(data);
        } catch (error) {
          showSnackbar(error.apiMessage || 'Erro ao carregar comanda', 'error');
        } finally {
          setLoadingData(false);
        }
      } else {
        reset({ comanda: '', cliente_id: '' });
        setLoadingData(false);
      }
    };
    loadComanda();
  }, [id, reset]);

  // ── Salvar ──
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const comandaData = {
        comanda: data.comanda,
        data_hora: isNovaComanda ? new Date().toISOString().slice(0, 16) : data.data_hora,
        cliente_id: data.cliente_id || null,
        funcionario_id: isNovaComanda ? (user?.id || '') : data.funcionario_id,
        status: 0, // Status: aberta
      };

      let savedComanda;

      if (!isNovaComanda) {
        savedComanda = await comandaService.update(id, comandaData);
        showSnackbar('Comanda atualizada com sucesso!', 'success');
      } else {
        savedComanda = await comandaService.create(comandaData);
        showSnackbar('Comanda aberta com sucesso!', 'success');
      }

      if (!savedComanda?.id) throw new Error(savedComanda?.detail || 'Erro ao salvar comanda.');

      navigate('/comandas');
    } catch (error) {
      showSnackbar(error.apiMessage || 'Erro ao salvar comanda', 'error');
    } finally {
      setLoading(false);
    }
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
    <PageLayout title={title}>
      <Box sx={{ maxWidth: 600 }}>
        <Paper elevation={0} sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>

          {/* Cabeçalho */}
          <Box sx={{ px: 3, py: 2, borderBottom: "0.5px solid #f1f5f9", bgcolor: "#f8fafc" }}>
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#1e293b" }}>
              Informações da comanda
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 0.25 }}>
              {isReadOnly
                ? 'Todos os campos estão em modo somente leitura.'
                : id
                  ? 'Edite os dados da comanda abaixo.'
                  : 'Preencha os dados abaixo para abrir uma nova comanda.'}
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
              {/* Número da comanda */}
              <Controller
                name="comanda"
                control={control}
                rules={{
                  required: validationRules.required,
                  pattern: { value: /^[0-9]+$/, message: 'A comanda deve conter apenas números' },
                }}
                render={({ field }) => (
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                      Comanda
                    </Typography>
                    <TextField
                      {...field}
                      value={field.value || ''}
                      fullWidth
                      type="number"
                      disabled={loading || isReadOnly}
                      placeholder="Ex: 14"
                      error={!!errors.comanda}
                      helperText={errors.comanda?.message || 'Número da comanda deve ser único e estar disponível'}
                      onBlur={() => {
                        if (!isReadOnly && (isNovaComanda || dirtyFields.comanda)) {
                          validateComanda(field.value);
                        }
                      }}
                      sx={fieldSx}
                    />
                  </Box>
                )}
              />

              {/* Data e hora — somente visualização */}
              {isReadOnly && (
                <Controller
                  name="data_hora"
                  control={control}
                  render={({ field }) => (
                    <Box>
                      <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                        Data e hora de abertura
                      </Typography>
                      <TextField
                        {...field}
                        value={field.value ? new Date(field.value).toLocaleString('pt-BR') : ''}
                        fullWidth
                        disabled
                        sx={fieldSx}
                      />
                    </Box>
                  )}
                />
              )}

              {/* Funcionário responsável — somente visualização */}
              {isReadOnly && (
                <Controller
                  name="funcionario_id"
                  control={control}
                  render={({ field }) => (
                    <Box>
                      <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                        Funcionário responsável
                      </Typography>
                      <TextField
                        {...field}
                        value={`ID: ${field.value || 'N/A'} - ${user?.nome || 'Funcionário'}`}
                        fullWidth
                        disabled
                        sx={fieldSx}
                      />
                    </Box>
                  )}
                />
              )}

              {/* Identificação do cliente — opcional */}
              <Controller
                name="cliente_id"
                control={control}
                render={({ field }) => (
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                      Identificação do cliente (opcional)
                    </Typography>
                    <TextField
                      {...field}
                      value={field.value || ''}
                      fullWidth
                      disabled={loading || isReadOnly}
                      placeholder="Nome do cliente ou observações"
                      error={!!errors.cliente_id}
                      helperText={errors.cliente_id?.message}
                      sx={fieldSx}
                    />
                  </Box>
                )}
              />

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
                  {isReadOnly ? 'Voltar' : 'Cancelar'}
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
                    {loading ? 'Salvando...' : id ? 'Atualizar' : 'Abrir comanda'}
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Paper>
      </Box>

      {/* Diálogo de comanda em uso — componente exclusivo */}
      <ComandaValidator
        open={comandaDialog.open}
        onClose={handleDialogCancel}
        existingRecord={comandaDialog.record}
        recordType="comanda"
        onView={handleDialogView}
        onEdit={handleDialogEdit}
      />
    </PageLayout>
  );
};

export default ComandaForm;