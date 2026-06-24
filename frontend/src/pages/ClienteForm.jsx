import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  TextField, Button, Box, Typography, Paper, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { ArrowBack, WarningAmber } from '@mui/icons-material';
import PageLayout from "../components/common/PageLayout";
import { useValidationRules } from '../hooks/useValidationRules';
import { clienteService } from '../services/clienteService';
import showSnackbar from '../utils/snackbar';

// ─── Máscaras ─────────────────────────────────────────────────────────────────
const applyMaskCpf = (value = '') =>
  value.replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    .slice(0, 14);

const applyMaskTelefone = (value = '') =>
  value.replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
    .slice(0, 15);

const stripMask = (value = '') => value.replace(/\D/g, '');

// ─── Dialog de CPF duplicado ──────────────────────────────────────────────────
function CpfDuplicadoDialog({ open, cliente, onCancel, onView, onEdit }) {
  if (!cliente) return null;
  return (
    <Dialog open={open} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, color: "#b45309" }}>
        <WarningAmber sx={{ fontSize: 20 }} />
        CPF já cadastrado
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ fontSize: 14, color: "#64748b" }}>
          O CPF informado já está cadastrado para o cliente{' '}
          <strong style={{ color: "#1e293b" }}>{cliente.nome}</strong>.
        </Typography>
        <Typography sx={{ fontSize: 13, color: "#94a3b8", mt: 1 }}>
          O que deseja fazer?
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button
          size="small"
          onClick={onCancel}
          sx={{ color: "#64748b", borderRadius: 2, "&:hover": { bgcolor: "#f1f5f9" } }}
        >
          Cancelar
        </Button>
        <Button
          size="small"
          onClick={onView}
          sx={{
            color: "#0369a1",
            border: "1px solid #bae6fd",
            borderRadius: 2,
            "&:hover": { bgcolor: "#e0f2fe" },
          }}
        >
          Visualizar
        </Button>
        <Button
          size="small"
          variant="contained"
          onClick={onEdit}
          sx={{
            bgcolor: "#1a1f2e",
            borderRadius: 2,
            "&:hover": { bgcolor: "#f59e0b", color: "#1a1f2e" },
          }}
        >
          Editar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
const ClienteForm = () => {
  const { id, opr } = useParams();
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    formState: { errors, dirtyFields },
    reset,
  } = useForm();

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [cpfDuplicado, setCpfDuplicado] = useState(null);

  const validationRules = useValidationRules();
  const isReadOnly = opr === 'view';

  const title = opr === 'view'
    ? `Visualizar Cliente: ${id}`
    : id
      ? `Editar Cliente: ${id}`
      : 'Novo Cliente';

  // ── Handlers de máscara ──
  const handleCpfChange = (onChange) => (e) => onChange(applyMaskCpf(e.target.value));
  const handleTelefoneChange = (onChange) => (e) => onChange(applyMaskTelefone(e.target.value));

  // ── Cancelar ──
  const handleCancel = () => navigate('/clientes');

  // ── Dialog CPF duplicado ──
  const handleCpfDuplicadoCancel = () => setCpfDuplicado(null);
  const handleCpfDuplicadoView   = () => { navigate(`/cliente/view/${cpfDuplicado.id}`); setCpfDuplicado(null); };
  const handleCpfDuplicadoEdit   = () => { navigate(`/cliente/edit/${cpfDuplicado.id}`); setCpfDuplicado(null); };

  // ── Submit ──
  const onSubmit = async (data) => {
    // Declarado fora do try para ser acessível no catch
    const payload = {
      ...data,
      cpf: stripMask(data.cpf),
      telefone: stripMask(data.telefone),
    };

    try {
      setLoading(true);

      let retorno;

      if (id) {
        const changedData = {};
        Object.keys(dirtyFields).forEach(key => {
          if (dirtyFields[key]) changedData[key] = payload[key];
        });

        if (Object.keys(changedData).length === 0) {
          showSnackbar('Nenhuma alteração detectada', 'info');
          return;
        }

        retorno = await clienteService.update(id, changedData);
        showSnackbar('Cliente atualizado com sucesso!', 'success');
      } else {
        retorno = await clienteService.create(payload);
        showSnackbar('Cliente criado com sucesso!', 'success');
      }

      if (!retorno?.id) throw new Error(retorno?.detail || 'Erro ao salvar cliente.');

      navigate('/clientes');
    } catch (error) {
      const msg = error?.response?.data?.detail || error?.apiMessage || '';
      if (error?.response?.status === 409 || msg.toLowerCase().includes('cpf')) {
        try {
          const lista = await clienteService.list({ cpf: payload.cpf, limit: 1 });
          const existente = Array.isArray(lista) ? lista[0] : lista?.data?.[0];
          if (existente) {
            setCpfDuplicado(existente);
            return;
          }
        } catch {
          // fallback genérico
        }
        showSnackbar('CPF já cadastrado para outro cliente.', 'error');
      } else {
        showSnackbar(msg || 'Erro ao salvar cliente', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Carregar dados ──
  useEffect(() => {
    const loadCliente = async () => {
      if (id) {
        try {
          setLoadingData(true);
          const data = await clienteService.getById(id);
          reset({
            ...data,
            cpf: applyMaskCpf(data.cpf || ''),
            telefone: applyMaskTelefone(data.telefone || ''),
          });
        } catch {
          showSnackbar('Erro ao carregar cliente', 'error');
          navigate('/clientes');
        } finally {
          setLoadingData(false);
        }
      } else {
        setLoadingData(false);
      }
    };
    loadCliente();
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
              Informações do cliente
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 0.25 }}>
              {isReadOnly
                ? 'Todos os campos estão em modo somente leitura.'
                : id
                  ? 'Edite os dados do cliente abaixo.'
                  : 'Preencha os dados abaixo para cadastrar um novo cliente.'}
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
              {/* Nome */}
              <Controller
                name="nome"
                control={control}
                defaultValue=""
                rules={validationRules.nome}
                render={({ field }) => (
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                      Nome completo
                    </Typography>
                    <TextField
                      {...field}
                      fullWidth
                      disabled={isReadOnly}
                      placeholder="Ex: Maria da Silva"
                      error={!!errors.nome}
                      helperText={errors.nome?.message}
                      sx={fieldSx}
                    />
                  </Box>
                )}
              />

              {/* CPF */}
              <Controller
                name="cpf"
                control={control}
                defaultValue=""
                rules={{
                  required: 'CPF é obrigatório',
                  validate: (v) => stripMask(v).length === 11 || 'CPF inválido (11 dígitos)',
                }}
                render={({ field: { onChange, value, ...rest } }) => (
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                      CPF
                    </Typography>
                    <TextField
                      {...rest}
                      value={value}
                      onChange={handleCpfChange(onChange)}
                      fullWidth
                      disabled={isReadOnly}
                      placeholder="000.000.000-00"
                      error={!!errors.cpf}
                      helperText={errors.cpf?.message}
                      sx={fieldSx}
                    />
                  </Box>
                )}
              />

              {/* Telefone */}
              <Controller
                name="telefone"
                control={control}
                defaultValue=""
                rules={{
                  required: 'Telefone é obrigatório',
                  validate: (v) => stripMask(v).length >= 10 || 'Telefone inválido',
                }}
                render={({ field: { onChange, value, ...rest } }) => (
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                      Telefone
                    </Typography>
                    <TextField
                      {...rest}
                      value={value}
                      onChange={handleTelefoneChange(onChange)}
                      fullWidth
                      disabled={isReadOnly}
                      placeholder="(00) 00000-0000"
                      error={!!errors.telefone}
                      helperText={errors.telefone?.message}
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
                    {loading ? 'Salvando...' : id ? 'Atualizar cliente' : 'Cadastrar cliente'}
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Paper>
      </Box>

      {/* Dialog CPF duplicado */}
      <CpfDuplicadoDialog
        open={!!cpfDuplicado}
        cliente={cpfDuplicado}
        onCancel={handleCpfDuplicadoCancel}
        onView={handleCpfDuplicadoView}
        onEdit={handleCpfDuplicadoEdit}
      />
    </PageLayout>
  );
};

export default ClienteForm;