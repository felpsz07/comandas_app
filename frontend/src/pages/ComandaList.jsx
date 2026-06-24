import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Table, TableBody, TableCell, TableHead, TableRow,
  Paper, Box, Button, Chip, Typography, Card, CardContent, IconButton
} from '@mui/material';
import { FiberNew, Cancel as CancelIcon, AddCircle } from '@mui/icons-material';
import PageLayout from '../components/common/PageLayout';
import ActionButtons from '../components/common/ActionButtons';
import comandaService from '../services/comandaService';
import showSnackbar from '../utils/snackbar';
import { getStatusConfig } from '../constants/comandaStatus';
import showConfirm from '../utils/confirm';
import Pagination from '../components/common/Pagination';
import ComandaFilters from '../components/common/ComandaFilters';

function ComandaList() {
  const navigate = useNavigate();

  // Estados do componente
  const [comandas, setComandas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({ skip: 0, limit: 10, currentPage: 1 });
  const [hasItems, setHasItems] = useState(true);

  // Funções de navegação
  const handleView = (comanda) => navigate(`/comanda/view/${comanda.id}`);
  const handleEdit = (comanda) => navigate(`/comanda/edit/${comanda.id}`);
  const handleAddItem = (comanda) => navigate(`/comanda/consumo/${comanda.id}`);

  // Funções de manipulação de filtros
  const handleFilter = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, skip: 0, currentPage: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({});
    setPagination(prev => ({ ...prev, skip: 0, currentPage: 1 }));
  };

  // Funções de manipulação de paginação
  const handlePageChange = (newPage) => {
    const newSkip = (newPage - 1) * pagination.limit;
    setPagination(prev => ({ ...prev, skip: newSkip, currentPage: newPage }));
  };

  const handleItemsPerPageChange = (newLimit) => {
    setPagination(prev => ({ ...prev, limit: newLimit, skip: 0, currentPage: 1 }));
  };

  // Função de cancelar comanda com confirmação
  const handleCancel = (comanda) => {
    showConfirm(
      'Cancelar Comanda',
      `Tem certeza que deseja cancelar a comanda "${comanda.comanda}"?`,
      async () => {
        try {
          await comandaService.cancel(comanda.id);
          showSnackbar('Comanda cancelada com sucesso!', 'success');
          setComandas(prev => prev.filter(c => c.id !== comanda.id));
        } catch (error) {
          showSnackbar(error.apiMessage || 'Erro ao cancelar comanda', 'error');
        }
      }
    );
  };

  // Função de excluir comanda com confirmação
  const handleDelete = (comanda) => {
    showConfirm(
      'Excluir Comanda',
      `Tem certeza que deseja excluir a comanda "${comanda.comanda}"?`,
      async () => {
        try {
          await comandaService.delete(comanda.id);
          showSnackbar('Comanda excluída com sucesso!', 'success');
          setComandas(prev => prev.filter(c => c.id !== comanda.id));
        } catch (error) {
          showSnackbar(error.apiMessage || 'Erro ao excluir comanda', 'error');
        }
      }
    );
  };

  // Efeito para carregar comandas
  useEffect(() => {
    const loadComandas = async () => {
      try {
        setLoading(true);
        const params = { skip: pagination.skip, limit: pagination.limit, ...filters };
        const response = await comandaService.list(params);
        const data = Array.isArray(response) ? response : response.data || [];
        setComandas(data);
        setHasItems(data.length > 0);
      } catch (error) {
        showSnackbar(error.apiMessage || 'Erro ao carregar comandas', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadComandas();
  }, [pagination.skip, pagination.limit, filters]);

  const actions = (
    <Button
      variant="contained"
      onClick={() => navigate('/comanda')}
      startIcon={<FiberNew />}
      sx={{
        bgcolor: "#1a1f2e",
        color: "#fff",
        fontWeight: 600,
        px: 2.5,
        py: 1,
        borderRadius: 2,
        "&:hover": { bgcolor: "#f59e0b", color: "#1a1f2e" },
      }}
    >
      Abrir comanda
    </Button>
  );

  return (
    <PageLayout title="Comandas" actions={actions}>

      <Box sx={{ mb: 2 }}>
        <ComandaFilters
          onFilter={handleFilter}
          onClear={handleClearFilters}
          filters={filters}
        />
      </Box>

      {/* Desktop */}
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <Paper elevation={0} sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                {["Comanda", "Abertura", "Cliente", "Status", "Ações"].map((h) => (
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
              {comandas.map((comanda, i) => {
                const statusConfig = getStatusConfig(comanda.status);
                return (
                  <TableRow
                    key={comanda.id}
                    sx={{
                      "&:hover": { bgcolor: "#f8fafc" },
                      borderBottom: i < comandas.length - 1 ? "0.5px solid #f1f5f9" : "none",
                    }}
                  >
                    <TableCell>
                      <Typography sx={{ fontWeight: 500, fontSize: 14, color: "#1e293b" }}>
                        {comanda.comanda}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 13, color: "#64748b" }}>
                        {comanda.data_hora ? new Date(comanda.data_hora).toLocaleString('pt-BR') : '-'}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography sx={{ fontSize: 13, color: "#64748b" }}>
                        {comanda.cliente_id || '-'}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={statusConfig.label || 'Desconhecido'}
                        size="small"
                        sx={{
                          bgcolor: statusConfig.bg || "#f1f5f9",
                          color: statusConfig.text || "#64748b",
                          fontWeight: 600,
                          fontSize: 12,
                          border: "none",
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <ActionButtons onView={handleView} onEdit={handleEdit} onDelete={handleDelete} item={comanda}>
                        <IconButton
                          size="small"
                          title="Adicionar Consumo"
                          onClick={() => handleAddItem(comanda)}
                          sx={{
                            color: "#065f46",
                            "&:hover": { bgcolor: "#d1fae5" },
                          }}
                        >
                          <AddCircle fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          title="Cancelar Comanda"
                          onClick={() => handleCancel(comanda)}
                          sx={{
                            color: "#b45309",
                            "&:hover": { bgcolor: "#fef3c7" },
                          }}
                        >
                          <CancelIcon fontSize="small" />
                        </IconButton>
                      </ActionButtons>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>

        <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 1.5 }}>
          {comandas.length} comanda{comandas.length !== 1 ? "s" : ""} encontrada{comandas.length !== 1 ? "s" : ""}
        </Typography>
      </Box>

      {/* Mobile */}
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>
        {comandas.map((comanda) => {
          const statusConfig = getStatusConfig(comanda.status);
          return (
            <Card key={comanda.id} elevation={0} sx={{ mb: 1.5, border: "0.5px solid #e2e8f0", borderRadius: 2 }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: 14, color: "#1e293b" }}>
                    {comanda.comanda}
                  </Typography>
                  <Chip
                    label={statusConfig.label || 'Desconhecido'}
                    size="small"
                    sx={{
                      bgcolor: statusConfig.bg || "#f1f5f9",
                      color: statusConfig.text || "#64748b",
                      fontWeight: 600,
                      fontSize: 11,
                      border: "none",
                    }}
                  />
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 1.5 }}>
                  <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                    <strong>Abertura:</strong> {comanda.data_hora ? new Date(comanda.data_hora).toLocaleString('pt-BR') : '-'}
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                    <strong>Cliente:</strong> {comanda.cliente_id || '-'}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 0.5 }}>
                  <IconButton
                    size="small"
                    title="Adicionar Consumo"
                    onClick={() => handleAddItem(comanda)}
                    sx={{ color: "#065f46", "&:hover": { bgcolor: "#d1fae5" } }}
                  >
                    <AddCircle fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    title="Cancelar Comanda"
                    onClick={() => handleCancel(comanda)}
                    sx={{ color: "#b45309", "&:hover": { bgcolor: "#fef3c7" } }}
                  >
                    <CancelIcon fontSize="small" />
                  </IconButton>
                  <ActionButtons item={comanda} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Pagination
        currentPage={pagination.currentPage}
        itemsPerPage={pagination.limit}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
        loading={loading}
        hasItems={hasItems}
      />

    </PageLayout>
  );
}

export default ComandaList;