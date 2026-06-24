import { useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, TextField, CircularProgress,
  MenuItem, Select, FormControl, InputLabel, Avatar, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions, Chip
} from '@mui/material';
import { ArrowBack, ArrowForward, Person, Print, CheckCircle } from '@mui/icons-material';
import PageLayout from '../components/common/PageLayout';
import recebimentoService from '../services/recebimentoService';
import clienteService from '../services/clienteService';
import showSnackbar from '../utils/snackbar';
import { useAuth } from '../context/AuthContext';

const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

const getInitials = (nome = '') =>
  nome.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2,
    fontSize: 14,
    "&.Mui-focused fieldset": { borderColor: "#1a1f2e" },
  },
  "& .MuiInputLabel-root.Mui-focused": { color: "#1a1f2e" },
};

const RecebimentoForm = () => {
  const navigate = useNavigate();
  const { ids } = useParams(); // ids separados por vírgula na URL
  const { user } = useAuth();

  const comandasIds = (ids || '').split(',').filter(Boolean).map(Number);

  // Estados de conferência
  const [comandas, setComandas] = useState([]);
  const [loadingDetalhe, setLoadingDetalhe] = useState(true);

  // Estados de finalização
  const [clientes, setClientes] = useState([]);
  const [clienteId, setClienteId] = useState('');
  const [desconto, setDesconto] = useState('');
  const [acrescimo, setAcrescimo] = useState('');
  const [finalizando, setFinalizando] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Estados de comprovante
  const [comprovante, setComprovante] = useState(null);
  const [comprovanteOpen, setComprovanteOpen] = useState(false);
  const [loadingComprovante, setLoadingComprovante] = useState(false);

  // ── Carregar detalhe das comandas selecionadas ──
  useEffect(() => {
    if (comandasIds.length === 0) {
      showSnackbar('Nenhuma comanda selecionada', 'error');
      navigate('/recebimentos');
      return;
    }

    let active = true;

    const load = async () => {
      try {
        setLoadingDetalhe(true);
        const response = await recebimentoService.getComandasDetalhe(comandasIds);
        const data = Array.isArray(response) ? response : response.data || [];
        if (active) {
          setComandas(data);
          // pré-seleciona o cliente se todas as comandas tiverem o mesmo cliente
          const clientesUnicos = [...new Set(data.map(c => c.cliente?.id).filter(Boolean))];
          if (clientesUnicos.length === 1) setClienteId(clientesUnicos[0]);
        }
      } catch (error) {
        if (active) {
          showSnackbar(error.apiMessage || 'Erro ao carregar comandas selecionadas', 'error');
          navigate('/recebimentos');
        }
      } finally {
        if (active) setLoadingDetalhe(false);
      }
    };

    load();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  // ── Carregar clientes para o dropdown ──
  useEffect(() => {
    let active = true;
    const loadClientes = async () => {
      try {
        const response = await clienteService.list({ limit: 1000 });
        const data = Array.isArray(response) ? response : response.data || [];
        if (active) setClientes(data);
      } catch {
        // dropdown opcional, não bloqueia a tela
      }
    };
    loadClientes();
    return () => { active = false; };
  }, []);

  // ── Cálculos de totais ──
  const subtotalGeral = comandas.reduce((acc, c) => acc + (c.total || 0), 0);
  const totalItensGeral = comandas.reduce((acc, c) => acc + (c.quantidade_produtos || 0), 0);
  const descontoNum = Number(desconto) || 0;
  const acrescimoNum = Number(acrescimo) || 0;
  const valorFinal = Math.max(0, subtotalGeral - descontoNum + acrescimoNum);

  // ── Finalizar recebimento ──
  const handleFinalizar = async () => {
    setConfirmOpen(false);
    try {
      setFinalizando(true);
      const response = await recebimentoService.receberCompleto({
        comandas_ids: comandasIds,
        cliente_id: clienteId || null,
        funcionario_id: user?.id,
        desconto_valor: descontoNum,
        acrescimo_valor: acrescimoNum,
      });

      showSnackbar(response.mensagem || 'Recebimento realizado com sucesso!', 'success');

      // Buscar e exibir o comprovante automaticamente
      await handleVerComprovante(response.recebimento_id);
    } catch (error) {
      showSnackbar(error.apiMessage || 'Erro ao processar recebimento', 'error');
    } finally {
      setFinalizando(false);
    }
  };

  // ── Buscar comprovante ──
  const handleVerComprovante = async (recebimentoId) => {
    try {
      setLoadingComprovante(true);
      const data = await recebimentoService.getComprovante(recebimentoId);
      setComprovante(data);
      setComprovanteOpen(true);
    } catch {
      showSnackbar('Recebimento realizado, mas houve erro ao carregar o comprovante', 'error');
    } finally {
      setLoadingComprovante(false);
    }
  };

  const handleFecharComprovante = () => {
    setComprovanteOpen(false);
    navigate('/recebimentos');
  };

  const handleImprimirComprovante = () => {
    window.print();
  };

  const handleCancel = () => navigate('/recebimentos');

  // ── Loading inicial ──
  if (loadingDetalhe) {
    return (
      <PageLayout title="Conferência de Recebimento">
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress sx={{ color: "#1a1f2e" }} />
        </Box>
      </PageLayout>
    );
  }

  return (
    <>
      {/* CSS de impressão: ao imprimir, mostra só o cupom (#comprovante-print) */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #comprovante-print, #comprovante-print * {
            visibility: visible;
          }
          #comprovante-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 320px;
            margin: 0 auto;
            padding: 16px;
          }
          @page {
            margin: 8mm;
          }
        }
      `}</style>

      <PageLayout title="Conferência de Recebimento">
        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', lg: 'row' }, alignItems: 'flex-start' }}>

          {/* Coluna esquerda: comandas e itens para conferência */}
          <Box sx={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {comandas.map((comanda) => (
              <Paper key={comanda.id} elevation={0} sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>
                <Box sx={{ px: 2.5, py: 1.5, borderBottom: "0.5px solid #f1f5f9", bgcolor: "#f8fafc", display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#1e293b" }}>
                      Comanda {comanda.comanda}
                    </Typography>
                    {comanda.cliente?.nome && (
                      <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                        Cliente: {comanda.cliente.nome}
                      </Typography>
                    )}
                  </Box>
                  <Typography sx={{ fontWeight: 700, fontSize: 15, color: "#065f46" }}>
                    {formatCurrency(comanda.total)}
                  </Typography>
                </Box>

                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                  {comanda.itens.map((item) => (
                    <Box key={item.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar
                        src={item.produto?.foto || undefined}
                        variant="rounded"
                        sx={{ width: 40, height: 40, bgcolor: "#f59e0b22", color: "#f59e0b", fontSize: 12, fontWeight: 700 }}
                      >
                        {!item.produto?.foto && getInitials(item.produto?.nome || '?')}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1e293b" }} noWrap>
                          {item.produto?.nome || 'Produto'}
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                          {item.quantidade}x · {formatCurrency(item.valor_unitario)}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
                        {formatCurrency(item.valor_unitario * item.quantidade)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            ))}
          </Box>

          {/* Coluna direita: resumo + finalização */}
          <Box sx={{ width: { xs: '100%', lg: 380 }, flexShrink: 0 }}>
            <Paper elevation={0} sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden", position: { lg: 'sticky' }, top: { lg: 16 } }}>
              <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>

                <Typography sx={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>
                  {comandas.length} comanda{comandas.length !== 1 ? 's' : ''} selecionada{comandas.length !== 1 ? 's' : ''} · {totalItensGeral} {totalItensGeral === 1 ? 'item' : 'itens'}
                </Typography>

                {/* Associar cliente */}
                <FormControl fullWidth size="small" sx={fieldSx}>
                  <InputLabel id="cliente-label">Associar Cliente (Opcional)</InputLabel>
                  <Select
                    labelId="cliente-label"
                    label="Associar Cliente (Opcional)"
                    value={clienteId}
                    onChange={(e) => setClienteId(e.target.value)}
                    startAdornment={<Person sx={{ fontSize: 16, color: "#94a3b8", mr: 0.5 }} />}
                  >
                    <MenuItem value="">
                      <em>Nenhum</em>
                    </MenuItem>
                    {clientes.map((cli) => (
                      <MenuItem key={cli.id} value={cli.id}>
                        {cli.nome} {cli.cpf ? `(${cli.cpf})` : ''}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Desconto / Acréscimo */}
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <TextField
                    label="Desconto (R$)"
                    type="number"
                    size="small"
                    fullWidth
                    value={desconto}
                    onChange={(e) => setDesconto(e.target.value)}
                    slotProps={{ htmlInput: { step: '0.01', min: '0' } }}
                    sx={fieldSx}
                  />
                  <TextField
                    label="Acréscimo (R$)"
                    type="number"
                    size="small"
                    fullWidth
                    value={acrescimo}
                    onChange={(e) => setAcrescimo(e.target.value)}
                    slotProps={{ htmlInput: { step: '0.01', min: '0' } }}
                    sx={fieldSx}
                  />
                </Box>

                {/* Totais */}
                <Box sx={{ borderTop: "0.5px solid #f1f5f9", pt: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography sx={{ fontSize: 13, color: "#64748b" }}>Subtotal:</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1e293b" }}>
                      {formatCurrency(subtotalGeral)}
                    </Typography>
                  </Box>
                  {descontoNum > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography sx={{ fontSize: 13, color: "#b45309" }}>Desconto:</Typography>
                      <Typography sx={{ fontSize: 13, color: "#b45309" }}>- {formatCurrency(descontoNum)}</Typography>
                    </Box>
                  )}
                  {acrescimoNum > 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography sx={{ fontSize: 13, color: "#065f46" }}>Acréscimo:</Typography>
                      <Typography sx={{ fontSize: 13, color: "#065f46" }}>+ {formatCurrency(acrescimoNum)}</Typography>
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>
                      Total Final:
                    </Typography>
                    <Typography sx={{ fontSize: 20, fontWeight: 700, color: "#065f46" }}>
                      {formatCurrency(valorFinal)}
                    </Typography>
                  </Box>
                </Box>

                {/* Operador */}
                <Chip
                  label={`Operador: ${user?.nome || 'Funcionário'}`}
                  size="small"
                  sx={{ bgcolor: "#f1f5f9", color: "#64748b", fontSize: 12, alignSelf: 'flex-start' }}
                />

                {/* Botões */}
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <Button
                    onClick={handleCancel}
                    startIcon={<ArrowBack />}
                    disabled={finalizando}
                    sx={{ color: "#64748b", borderRadius: 2, "&:hover": { bgcolor: "#f1f5f9" } }}
                  >
                    Voltar
                  </Button>
                  <Button
                    fullWidth
                    variant="contained"
                    endIcon={<ArrowForward />}
                    disabled={finalizando}
                    onClick={() => setConfirmOpen(true)}
                    sx={{
                      bgcolor: "#059669",
                      py: 1.25,
                      borderRadius: 2,
                      fontWeight: 700,
                      "&:hover": { bgcolor: "#047857" },
                    }}
                  >
                    {finalizando ? 'Processando...' : 'Finalizar Recebimento'}
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Box>
        </Box>

        {/* Dialog de confirmação */}
        <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontSize: 16, fontWeight: 700, color: "#1e293b" }}>
            Confirmar recebimento
          </DialogTitle>
          <DialogContent>
            <Typography sx={{ fontSize: 14, color: "#64748b" }}>
              Confirma o recebimento de <strong>{comandas.length} comanda{comandas.length !== 1 ? 's' : ''}</strong> no
              valor total de <strong style={{ color: "#065f46" }}>{formatCurrency(valorFinal)}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
            <Button
              size="small"
              onClick={() => setConfirmOpen(false)}
              sx={{ color: "#64748b", borderRadius: 2, "&:hover": { bgcolor: "#f1f5f9" } }}
            >
              Cancelar
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={handleFinalizar}
              sx={{
                bgcolor: "#059669",
                borderRadius: 2,
                fontWeight: 600,
                "&:hover": { bgcolor: "#047857" },
              }}
            >
              Confirmar
            </Button>
          </DialogActions>
        </Dialog>

        {/* Modal de comprovante */}
        <Dialog open={comprovanteOpen} onClose={handleFecharComprovante} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, color: "#065f46" }}>
            <CheckCircle sx={{ fontSize: 22 }} />
            Comprovante de Recebimento
          </DialogTitle>
          <DialogContent>
            {loadingComprovante || !comprovante ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress sx={{ color: "#1a1f2e" }} />
              </Box>
            ) : (
              <Box id="comprovante-print" sx={{ fontFamily: 'monospace', fontSize: 13 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 15, textAlign: 'center' }}>
                  {comprovante.cabecalho?.empresa}
                </Typography>
                <Typography sx={{ fontSize: 12, textAlign: 'center', color: "#64748b" }}>
                  {comprovante.cabecalho?.documento} #{comprovante.cabecalho?.recebimento_id}
                </Typography>

                <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />

                <Typography sx={{ fontSize: 12 }}>
                  <strong>Data:</strong> {comprovante.recebimento?.data_hora ? new Date(comprovante.recebimento.data_hora).toLocaleString('pt-BR') : '-'}
                </Typography>
                <Typography sx={{ fontSize: 12 }}>
                  <strong>Operador:</strong> {comprovante.funcionario?.nome}
                </Typography>
                {comprovante.cliente?.nome && (
                  <Typography sx={{ fontSize: 12 }}>
                    <strong>Cliente:</strong> {comprovante.cliente.nome}
                  </Typography>
                )}

                <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />

                {comprovante.comandas?.map((c, idx) => (
                  <Box key={idx} sx={{ mb: 1.5 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: 12 }}>
                      Comanda {c.comanda}
                    </Typography>
                    {c.itens?.map((item) => (
                      <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                        <Typography sx={{ fontSize: 12 }}>
                          {item.quantidade}x {item.produto?.nome}
                        </Typography>
                        <Typography sx={{ fontSize: 12 }}>
                          {formatCurrency(item.valor_unitario * item.quantidade)}
                        </Typography>
                      </Box>
                    ))}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, mt: 0.25 }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 700 }}>Subtotal</Typography>
                      <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{formatCurrency(c.total)}</Typography>
                    </Box>
                  </Box>
                ))}

                <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontSize: 12 }}>Subtotal geral</Typography>
                  <Typography sx={{ fontSize: 12 }}>{formatCurrency(comprovante.resumo_valores?.subtotal_geral)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontSize: 12 }}>Desconto</Typography>
                  <Typography sx={{ fontSize: 12 }}>- {formatCurrency(comprovante.resumo_valores?.desconto_total)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontSize: 12 }}>Acréscimo</Typography>
                  <Typography sx={{ fontSize: 12 }}>+ {formatCurrency(comprovante.resumo_valores?.acrescimo_total)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 14 }}>Total Final</Typography>
                  <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#065f46" }}>
                    {formatCurrency(comprovante.resumo_valores?.valor_final)}
                  </Typography>
                </Box>

                <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />

                <Typography sx={{ fontSize: 11, textAlign: 'center', color: "#94a3b8" }}>
                  {comprovante.rodape?.mensagem}
                </Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
            <Button
              size="small"
              startIcon={<Print />}
              onClick={handleImprimirComprovante}
              sx={{ color: "#64748b", borderRadius: 2, "&:hover": { bgcolor: "#f1f5f9" } }}
            >
              Imprimir
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={handleFecharComprovante}
              sx={{ bgcolor: "#1a1f2e", borderRadius: 2, fontWeight: 600, "&:hover": { bgcolor: "#f59e0b", color: "#1a1f2e" } }}
            >
              Concluir
            </Button>
          </DialogActions>
        </Dialog>
      </PageLayout>
    </>
  );
};

export default RecebimentoForm;