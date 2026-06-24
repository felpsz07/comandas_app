import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  TextField, Button, Box, Typography, Paper, CircularProgress, MenuItem
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import PageLayout from "../components/common/PageLayout";
import { useValidationRules } from '../hooks/useValidationRules';
import { funcionarioService } from '../services/funcionarioService';
import { GROUP_OPTIONS } from '../constants/userGroups';
import showSnackbar from '../utils/snackbar';
import UniqueValidator, { useFieldValidation } from '../components/common/UniqueValidator';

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

const FuncionarioForm = () => {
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

  const validationRules = useValidationRules();
  const isReadOnly = opr === 'view';

  const title = opr === 'view'
    ? `Visualizar Funcionário: ${id}`
    : id
      ? `Editar Funcionário: ${id}`
      : 'Novo Funcionário';

  const { dialog: cpfDialog, validateField: validateCpf, closeDialog, clearField } = useFieldValidation(
    funcionarioService, id, 'checkCpfExists'
  );

  const handleDialogCancel = () => {
    closeDialog();
    clearField();
    reset(prev => ({ ...prev, cpf: '' }));
  };

  const handleDialogView = (funcionario) => {
    closeDialog();
    navigate(`/funcionario/view/${funcionario.id}`);
  };

  const handleDialogEdit = (funcionario) => {
    closeDialog();
    navigate(`/funcionario/edit/${funcionario.id}`);
  };

  const handleCpfChange = (onChange) => (e) => {
    onChange(applyMaskCpf(e.target.value));
  };

  const handleTelefoneChange = (onChange) => (e) => {
    onChange(applyMaskTelefone(e.target.value));
  };

  const handleCancel = () => navigate('/funcionarios');

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      cpf: stripMask(data.cpf),
      telefone: stripMask(data.telefone),
      grupo: Number(data.grupo),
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

        retorno = await funcionarioService.update(id, changedData);
        showSnackbar('Funcionário atualizado com sucesso!', 'success');
      } else {
        retorno = await funcionarioService.create(payload);
        showSnackbar('Funcionário criado com sucesso!', 'success');
      }

      if (!retorno?.id) throw new Error(retorno?.detail || 'Erro ao salvar funcionário.');

      navigate('/funcionarios');
    } catch (error) {
      const msg = error?.response?.data?.detail || error?.apiMessage || '';
      showSnackbar(msg || 'Erro ao salvar funcionário', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadFuncionario = async () => {
      if (id) {
        try {
          setLoadingData(true);
          const data = await funcionarioService.getById(id);
          reset({
            ...data,
            cpf: applyMaskCpf(data.cpf || ''),
            telefone: applyMaskTelefone(data.telefone || ''),
          });
        } catch {
          showSnackbar('Erro ao carregar funcionário', 'error');
          navigate('/funcionarios');
        } finally {
          setLoadingData(false);
        }
      } else {
        setLoadingData(false);
      }
    };
    loadFuncionario();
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

          <Box sx={{ px: 3, py: 2, borderBottom: "0.5px solid #f1f5f9", bgcolor: "#f8fafc" }}>
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#1e293b" }}>
              Informações do funcionário
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 0.25 }}>
              {isReadOnly
                ? 'Todos os campos estão em modo somente leitura.'
                : id
                  ? 'Edite os dados do funcionário abaixo.'
                  : 'Preencha os dados abaixo para cadastrar um novo funcionário.'}
            </Typography>
          </Box>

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
                      Nome completo
                    </Typography>
                    <TextField
                      {...field}
                      fullWidth
                      disabled={isReadOnly}
                      placeholder="Ex: João da Silva"
                      error={!!errors.nome}
                      helperText={errors.nome?.message}
                      sx={fieldSx}
                    />
                  </Box>
                )}
              />

              <Controller
                name="matricula"
                control={control}
                defaultValue=""
                rules={{ required: 'Matrícula é obrigatória' }}
                render={({ field }) => (
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                      Matrícula
                    </Typography>
                    <TextField
                      {...field}
                      fullWidth
                      disabled={isReadOnly}
                      placeholder="Ex: MAT001"
                      error={!!errors.matricula}
                      helperText={errors.matricula?.message}
                      sx={fieldSx}
                    />
                  </Box>
                )}
              />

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
                      onBlur={() => {
                        if (!isReadOnly) validateCpf(stripMask(value));
                      }}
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

              <Controller
                name="grupo"
                control={control}
                defaultValue=""
                rules={{ required: 'Grupo é obrigatório' }}
                render={({ field }) => (
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                      Grupo
                    </Typography>
                    <TextField
                      {...field}
                      select
                      fullWidth
                      disabled={isReadOnly}
                      error={!!errors.grupo}
                      helperText={errors.grupo?.message}
                      sx={fieldSx}
                    >
                      {GROUP_OPTIONS.map(opt => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Box>
                )}
              />

              {!id && !isReadOnly && (
                <Controller
                  name="senha"
                  control={control}
                  defaultValue=""
                  rules={{
                    required: 'Senha é obrigatória',
                    minLength: { value: 6, message: 'Mínimo 6 caracteres' },
                  }}
                  render={({ field }) => (
                    <Box>
                      <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748b", mb: 0.75 }}>
                        Senha
                      </Typography>
                      <TextField
                        {...field}
                        fullWidth
                        type="password"
                        placeholder="Mínimo 6 caracteres"
                        error={!!errors.senha}
                        helperText={errors.senha?.message}
                        sx={fieldSx}
                      />
                    </Box>
                  )}
                />
              )}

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
                    {loading ? 'Salvando...' : id ? 'Atualizar funcionário' : 'Cadastrar funcionário'}
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Paper>
      </Box>

      <UniqueValidator
        open={cpfDialog.open}
        onClose={handleDialogCancel}
        existingRecord={cpfDialog.record}
        recordType="funcionário"
        onView={handleDialogView}
        onEdit={handleDialogEdit}
      />
    </PageLayout>
  );
};

export default FuncionarioForm;