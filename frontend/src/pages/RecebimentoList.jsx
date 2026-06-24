import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Box, Typography, Card, CardContent, Paper, Button,
  Checkbox, Chip, CircularProgress, Avatar
} from '@mui/material';
import { PointOfSale, Person } from '@mui/icons-material';
import PageLayout from '../components/common/PageLayout';
import RecebimentoFilters from '../components/common/RecebimentoFilters';
import recebimentoService from '../services/recebimentoService';
import showSnackbar from '../utils/snackbar';

const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

const formatDateTime = (dataHora) =>
  dataHora ? new Date(dataHora).toLocaleString('pt-BR') : '-';

const getInitials = (nome = '') =>
  nome.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

function RecebimentoList() {
  const navigate = useNavigate();

  const [comandas, setComandas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selecionadas, setSelecionadas] = useState([]);
  const [filters, setFilters] = useState({ comanda: '', cliente: '' });

  // ── Filtro client-side: não chama a API, só filtra o array já carregado ──
  const handleFilter = (novosFilters) => setFilters(novosFilters);
  const handleClearFilters = () => setFilters({ comanda: '', cliente: '' });

  const comandasFiltradas = comandas.filter((c) => {
    const matchComanda = filters.comanda
      ? c.comanda?.toLowerCase().includes(filters.comanda.toLowerCase())
      : true;
    const matchCliente = filters.cliente
      ? c.cliente?.nome?.toLowerCase().includes(filters.cliente.toLowerCase())
      : true;
    return matchComanda && matchCliente;
  });

  // ── Carregar dashboard de comandas abertas ──
  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const response = await recebimentoService.getDashboard();
        const data = Array.isArray(response) ? response : response.data || [];
        if (active) setComandas(data);
      } catch {
        if (active) showSnackbar('Erro ao carregar comandas abertas', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, []);

  // ── Seleção de comandas ──
  const isSelecionada = (id) => selecionadas.includes(id);

  const toggleSelecao = (id) => {
    setSelecionadas(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleLimparSelecao = () => setSelecionadas([]);

  // ── Avançar para conferência ──
  const handleConferirReceber = () => {
    if (selecionadas.length === 0) {
      showSnackbar('Selecione ao menos uma comanda para receber', 'info');
      return;
    }
    navigate(`/recebimento/conferir/${selecionadas.join(',')}`);
  };

  // ── Totais da seleção atual (cálculo rápido só pra feedback visual) ──
  const totalSelecionado = comandas
    .filter(c => selecionadas.includes(c.id))
    .reduce((acc, c) => acc + (c.total || 0), 0);

  const actions = (
    <Button
      variant="contained"
      disabled={selecionadas.length === 0}
      onClick={handleConferirReceber}
      startIcon={<PointOfSale />}
      sx={{
        bgcolor: "#059669",
        color: "#fff",
        fontWeight: 600,
        px: 2.5,
        py: 1,
        borderRadius: 2,
        "&:hover": { bgcolor: "#047857" },
        "&.Mui-disabled": { bgcolor: "#e2e8f0", color: "#94a3b8" },
      }}
    >
      Conferir e Receber {selecionadas.length > 0 ? `(${selecionadas.length})` : ''}
    </Button>
  );

  return (
    <PageLayout title="Recebimento - Comandas Abertas" actions={actions}>

      <Box sx={{ mb: 2 }}>
        <RecebimentoFilters onFilter={handleFilter} onClear={handleClearFilters} />
      </Box>

      {/* Barra de seleção ativa */}
      {selecionadas.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            mb: 2, p: 1.5, border: "1px solid #059669", borderRadius: 2,
            bgcolor: "#ecfdf5", display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', flexWrap: 'wrap', gap: 1,
          }}
        >
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#065f46" }}>
            {selecionadas.length} comanda{selecionadas.length !== 1 ? 's' : ''} selecionada{selecionadas.length !== 1 ? 's' : ''} · Total: {formatCurrency(totalSelecionado)}
          </Typography>
          <Button
            size="small"
            onClick={handleLimparSelecao}
            sx={{ color: "#065f46", fontSize: 12, "&:hover": { bgcolor: "#d1fae5" } }}
          >
            Limpar seleção
          </Button>
        </Paper>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress sx={{ color: "#1a1f2e" }} />
        </Box>
      ) : comandasFiltradas.length === 0 ? (
        <Paper elevation={0} sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, p: 3, textAlign: 'center' }}>
          <Typography sx={{ fontSize: 13, color: "#94a3b8" }}>
            {comandas.length === 0 ? 'Nenhuma comanda aberta no momento' : 'Nenhuma comanda encontrada com esse filtro'}
          </Typography>
        </Paper>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: 1.5,
          }}
        >
          {comandasFiltradas.map((c) => {
            const selecionada = isSelecionada(c.id);
            return (
              <Card
                key={c.id}
                elevation={0}
                onClick={() => toggleSelecao(c.id)}
                sx={{
                  cursor: 'pointer',
                  border: selecionada ? "1.5px solid #059669" : "0.5px solid #e2e8f0",
                  borderRadius: 2,
                  bgcolor: selecionada ? "#ecfdf5" : "#fff",
                  transition: 'all 0.15s',
                  position: 'relative',
                  "&:hover": { borderColor: "#059669", boxShadow: '0 4px 12px rgba(0,0,0,0.06)' },
                }}
              >
                <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
                    <Checkbox
                      checked={selecionada}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggleSelecao(c.id)}
                      size="small"
                      sx={{
                        p: 0, mt: 0.25,
                        color: "#cbd5e1",
                        "&.Mui-checked": { color: "#059669" },
                      }}
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 14, color: "#1e293b" }}>
                        Comanda {c.comanda}
                      </Typography>
                      <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                        {formatDateTime(c.data_hora)}
                      </Typography>
                    </Box>
                  </Box>

                  {c.cliente?.nome && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                      <Avatar sx={{ width: 18, height: 18, bgcolor: "#f59e0b22", color: "#f59e0b", fontSize: 9 }}>
                        {getInitials(c.cliente.nome)}
                      </Avatar>
                      <Typography sx={{ fontSize: 11, color: "#64748b" }} noWrap>
                        {c.cliente.nome}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1.25 }}>
                    <Chip
                      label={`${c.quantidade_produtos} ${c.quantidade_produtos === 1 ? 'item' : 'itens'}`}
                      size="small"
                      sx={{ bgcolor: "#f1f5f9", color: "#64748b", fontSize: 11, height: 22 }}
                    />
                    <Typography sx={{ fontWeight: 700, fontSize: 15, color: "#065f46" }}>
                      {formatCurrency(c.total)}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Person sx={{ fontSize: 14 }} />
        Selecione uma ou mais comandas e clique em "Conferir e Receber" para finalizar o pagamento.
      </Typography>

    </PageLayout>
  );
}

export default RecebimentoList;