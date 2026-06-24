import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  TextField, Button, Box, CircularProgress, Typography,
  MenuItem, FormControl, InputLabel, Select,
  Table, TableBody, TableCell, TableHead, TableRow, Paper
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, ArrowBack } from '@mui/icons-material';
import PageLayout from "../components/common/PageLayout";
import ActionButtons from '../components/common/ActionButtons';
import { useValidationRules } from '../hooks/useValidationRules';
import comandaService from '../services/comandaService';
import produtoService from '../services/produtoService';
import showSnackbar from '../utils/snackbar';
import showConfirm from '../utils/confirm';
import { useAuth } from '../context/AuthContext';

const ComandaConsumoForm = () => {
  // Hooks de navegação e parâmetros
  const { id } = useParams();
  const navigate = useNavigate();

  // Hook de autenticação
  const { user } = useAuth();

  // Hook de formulário para adicionar itens
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    defaultValues: {
      produto_id: '',
      quantidade: 1,
      funcionario_id: user?.id || '',
    },
  });

  // Estados do componente
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [comanda, setComanda] = useState(null);
  const [itens, setItens] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [loadingProdutos, setLoadingProdutos] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);

  // Configurações e validações
  const validationRules = useValidationRules();

  // ── Carregar dados da comanda e produtos ──
  useEffect(() => {
    const loadData = async () => {
      try {
        const comandaData = await comandaService.getById(id);
        setComanda(comandaData);

        const itensData = await comandaService.listItems(id);
        setItens(itensData);

        setLoadingProdutos(true);
        const response = await produtoService.list({ limit: 1000 });
        const produtosData = Array.isArray(response) ? response : response.data || [];
        setProdutos(produtosData);
      } catch (error) {
        showSnackbar(error.apiMessage || 'Erro ao carregar dados da comanda', 'error');
      } finally {
        setLoadingData(false);
        setLoadingProdutos(false);
      }
    };

    if (id) loadData();
  }, [id]);

  // ── Adicionar / atualizar item de consumo ──
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const itemData = {
        produto_id: parseInt(data.produto_id),
        quantidade: parseInt(data.quantidade),
        funcionario_id: user?.id || data.funcionario_id,
        valor_unitario: produtos.find(p => p.id === parseInt(data.produto_id))?.valor_unitario || 0,
      };

      if (editingItemId) {
        await comandaService.updateItem(editingItemId, itemData);
        showSnackbar('Item atualizado com sucesso!', 'success');
        setEditingItemId(null);
      } else {
        await comandaService.addItem(id, itemData);
        showSnackbar('Item adicionado com sucesso!', 'success');
      }

      reset({ produto_id: '', quantidade: 1, funcionario_id: user?.id || '' });

      const itensData = await comandaService.listItems(id);
      setItens(itensData);
    } catch (error) {
      showSnackbar(error.apiMessage || 'Erro ao adicionar item', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ── Iniciar edição de um item ──
  const handleEditItem = (item) => {
    setEditingItemId(item.id);
    setValue('produto_id', item.produto_id);
    setValue('quantidade', item.quantidade);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Cancelar edição ──
  const handleCancelEdit = () => {
    setEditingItemId(null);
    reset({ produto_id: '', quantidade: 1, funcionario_id: user?.id || '' });
  };

  // ── Remover item de consumo ──
  const handleRemoveItem = (item) => {
    const pNome = item.produto?.nome || produtos.find(p => p.id === item.produto_id)?.nome || 'Produto';
    showConfirm(
      'Remover Item',
      `Tem certeza que deseja remover "${pNome}", quantidade ${item.quantidade}?`,
      async () => {
        try {
          await comandaService.removeItem(item.id);
          showSnackbar('Item removido com sucesso!', 'success');
          const itensData = await comandaService.listItems(id);
          setItens(itensData);
        } catch (error) {
          showSnackbar(error.apiMessage || 'Erro ao remover item', 'error');
        }
      }
    );
  };

  // ── Navegação ──
  const handleCancel = () => navigate('/comandas');

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      fontSize: 14,
      "&.Mui-focused fieldset": { borderColor: "#1a1f2e" },
    },
    "& .MuiInputLabel-root.Mui-focused": { color: "#1a1f2e" },
  };

  // ── Loading inicial ──
  if (loadingData) {
    return (
      <PageLayout title={`Consumo - Comanda ${id}`}>
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress sx={{ color: "#1a1f2e" }} />
        </Box>
      </PageLayout>
    );
  }

  return (
    <PageLayout title={`Consumo - Comanda ${comanda?.comanda}`}>

      {/* Informações da comanda */}
      {comanda && (
        <Paper
          elevation={0}
          sx={{ mb: 3, p: 2, border: "0.5px solid #e2e8f0", borderRadius: 2, bgcolor: "#f8fafc" }}
        >
          <Typography sx={{ fontWeight: 600, fontSize: 15, color: "#1e293b", mb: 0.5 }}>
            Comanda {comanda.comanda}
          </Typography>
          <Typography sx={{ fontSize: 13, color: "#64748b" }}>
            Cliente: {comanda.cliente_id || 'Não identificado'}
          </Typography>
          <Typography sx={{ fontSize: 13, color: "#64748b" }}>
            Abertura: {comanda.data_hora ? new Date(comanda.data_hora).toLocaleString('pt-BR') : '-'}
          </Typography>
        </Paper>
      )}

      {/* Formulário para adicionar itens */}
      <Paper elevation={0} sx={{ mb: 3, border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>
        <Box sx={{ px: 3, py: 2, borderBottom: "0.5px solid #f1f5f9", bgcolor: "#f8fafc" }}>
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#1e293b" }}>
            {editingItemId ? 'Editar item de consumo' : 'Adicionar item de consumo'}
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
            {/* Produto */}
            <Controller
              name="produto_id"
              control={control}
              rules={{ required: validationRules.required }}
              render={({ field }) => (
                <FormControl fullWidth sx={{ ...fieldSx, flex: 2, minWidth: 220 }}>
                  <InputLabel id="produto-label">Produto</InputLabel>
                  <Select
                    {...field}
                    labelId="produto-label"
                    label="Produto"
                    disabled={loading || loadingProdutos || !!editingItemId}
                    value={field.value || ''}
                  >
                    <MenuItem value="" disabled>Selecione um produto</MenuItem>
                    {produtos.map((produto) => (
                      <MenuItem key={produto.id} value={produto.id}>
                        {produto.nome} - R$ {Number(produto.valor_unitario).toFixed(2)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />

            {/* Quantidade */}
            <Controller
              name="quantidade"
              control={control}
              rules={{
                required: validationRules.required,
                min: { value: 1, message: 'Quantidade deve ser maior que 0' },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Quantidade"
                  type="number"
                  sx={{ ...fieldSx, width: 150 }}
                  error={!!errors.quantidade}
                  helperText={errors.quantidade?.message}
                  disabled={loading}
                />
              )}
            />
          </Box>

          {/* Funcionário — oculto, preenchido automaticamente */}
          <Controller
            name="funcionario_id"
            control={control}
            rules={{ required: validationRules.required }}
            render={({ field }) => (
              <input {...field} type="hidden" value={field.value || user?.id || ''} />
            )}
          />

          {/* Botões do formulário */}
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading || loadingProdutos}
              startIcon={editingItemId ? <EditIcon /> : <AddIcon />}
              sx={{
                bgcolor: "#1a1f2e",
                borderRadius: 2,
                px: 2.5,
                fontWeight: 600,
                "&:hover": { bgcolor: "#f59e0b", color: "#1a1f2e" },
              }}
            >
              {loading ? 'Processando...' : editingItemId ? 'Atualizar item' : 'Adicionar item'}
            </Button>

            {editingItemId && (
              <Button
                onClick={handleCancelEdit}
                disabled={loading}
                sx={{ color: "#64748b", borderRadius: 2, "&:hover": { bgcolor: "#f1f5f9" } }}
              >
                Cancelar edição
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Lista de itens de consumo */}
      <Typography sx={{ fontWeight: 600, fontSize: 15, color: "#1e293b", mb: 1.5 }}>
        Itens de consumo
      </Typography>

      {itens.length === 0 ? (
        <Paper elevation={0} sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, p: 3, textAlign: 'center' }}>
          <Typography sx={{ fontSize: 13, color: "#94a3b8" }}>
            Nenhum item de consumo registrado
          </Typography>
        </Paper>
      ) : (
        <Paper elevation={0} sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                {["Produto", "Quantidade", "Valor unitário", "Valor total", "Funcionário", "Ações"].map((h) => (
                  <TableCell
                    key={h}
                    sx={{ fontWeight: 600, fontSize: 12, color: "#94a3b8", py: 1.5, borderBottom: "0.5px solid #e2e8f0" }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {itens.map((item, i) => {
                const pNome = item.produto?.nome || produtos.find(p => p.id === item.produto_id)?.nome || 'Produto não encontrado';
                const fNome = item.funcionario?.nome || '-';
                const valorTotal = Number(item.valor_unitario) * Number(item.quantidade);

                return (
                  <TableRow
                    key={item.id}
                    sx={{
                      "&:hover": { bgcolor: "#f8fafc" },
                      borderBottom: i < itens.length - 1 ? "0.5px solid #f1f5f9" : "none",
                    }}
                  >
                    <TableCell>
                      <Typography sx={{ fontWeight: 500, fontSize: 14, color: "#1e293b" }}>{pNome}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 13, color: "#64748b" }}>{item.quantidade}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 13, color: "#64748b" }}>
                        R$ {Number(item.valor_unitario).toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#065f46" }}>
                        R$ {valorTotal.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: 13, color: "#64748b" }}>{fNome}</Typography>
                    </TableCell>
                    <TableCell>
                      <ActionButtons
                        item={item}
                        onEdit={handleEditItem}
                        onDelete={handleRemoveItem}
                        disabled={editingItemId === item.id}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>
      )}

      {/* Botões de ação */}
      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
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
          Voltar
        </Button>
      </Box>

    </PageLayout>
  );
};

export default ComandaConsumoForm;