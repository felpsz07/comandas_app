import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table, TableBody, TableCell, TableHead, TableRow,
  Paper, Button, Card, CardContent, Typography, Box
} from '@mui/material';
import { Add } from '@mui/icons-material';
import PageLayout from "../components/common/PageLayout";
import ActionButtons from "../components/common/ActionButtons";
import ClienteFilters from '../components/common/ClienteFilters';
import Pagination from '../components/common/Pagination';
import { clienteService } from '../services/clienteService';
import showSnackbar from '../utils/snackbar';
import showConfirm from '../utils/confirm';

const maskCpf = (value = '') =>
  value.replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    .slice(0, 14);

const maskTelefone = (value = '') =>
  value.replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
    .slice(0, 15);

const getInitials = (nome = '') =>
  nome.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

function ClienteList() {
  const navigate = useNavigate();

  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({ skip: 0, limit: 3, currentPage: 1 });
  const [hasItems, setHasItems] = useState(true);

  const handleView = (c) => navigate(`/cliente/view/${c.id}`);
  const handleEdit = (c) => navigate(`/cliente/edit/${c.id}`);

  const handleFilter = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, skip: 0, currentPage: 1 }));
  };

  const handleClearFilters = () => {
    setFilters({});
    setPagination(prev => ({ ...prev, skip: 0, currentPage: 1 }));
  };

  const handlePageChange = (newPage) => {
    const newSkip = (newPage - 1) * pagination.limit;
    setPagination(prev => ({ ...prev, skip: newSkip, currentPage: newPage }));
  };

  const handleItemsPerPageChange = (newLimit) => {
    setPagination(prev => ({ ...prev, limit: newLimit, skip: 0, currentPage: 1 }));
  };

  const handleDelete = (c) => {
    showConfirm(
      'Excluir Cliente',
      `Tem certeza que deseja excluir o cliente "${c.nome}"?`,
      async () => {
        try {
          await clienteService.delete(c.id);
          showSnackbar('Cliente excluído com sucesso!', 'success');
          setClientes(prev => prev.filter(item => item.id !== c.id));
        } catch {
          showSnackbar('Erro ao excluir cliente', 'error');
        }
      }
    );
  };

  useEffect(() => {
    const loadClientes = async () => {
      try {
        setLoading(true);
        const params = { skip: pagination.skip, limit: pagination.limit, ...filters };
        const response = await clienteService.list(params);
        const data = Array.isArray(response) ? response : response.data || [];
        setClientes(data);
        setHasItems(data.length > 0);
      } catch {
        showSnackbar('Erro ao carregar clientes', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadClientes();
  }, [pagination.skip, pagination.limit, filters]);

  const actions = (
    <Button
      variant="contained"
      onClick={() => navigate('/cliente')}
      startIcon={<Add />}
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
      Novo cliente
    </Button>
  );

  return (
    <PageLayout title="Clientes" actions={actions}>

      <Box sx={{ mb: 2 }}>
        <ClienteFilters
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
                {["#", "Cliente", "CPF", "Telefone", "Ações"].map((h) => (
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
              {clientes.map((c, i) => (
                <TableRow
                  key={c.id}
                  sx={{
                    "&:hover": { bgcolor: "#f8fafc" },
                    borderBottom: i < clientes.length - 1 ? "0.5px solid #f1f5f9" : "none",
                  }}
                >
                  <TableCell sx={{ color: "#94a3b8", fontSize: 13, width: 50 }}>
                    {c.id}
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          bgcolor: "#f59e0b11",
                          border: "0.5px solid #f59e0b44",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#f59e0b" }}>
                          {getInitials(c.nome)}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontWeight: 500, fontSize: 14, color: "#1e293b" }}>
                        {c.nome}
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 13, color: "#64748b", fontFamily: 'monospace' }}>
                      {maskCpf(c.cpf)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 13, color: "#64748b" }}>
                      {maskTelefone(c.telefone)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <ActionButtons
                      onView={handleView}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      item={c}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 1.5 }}>
          {clientes.length} cliente{clientes.length !== 1 ? "s" : ""} encontrado{clientes.length !== 1 ? "s" : ""}
        </Typography>
      </Box>

      {/* Mobile */}
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>
        {clientes.map((c) => (
          <Card key={c.id} elevation={0} sx={{ mb: 1.5, border: "0.5px solid #e2e8f0", borderRadius: 2 }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    bgcolor: "#f59e0b11",
                    border: "0.5px solid #f59e0b44",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#f59e0b" }}>
                    {getInitials(c.nome)}
                  </Typography>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: 14, color: "#1e293b" }}>
                    {c.nome}
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: "#94a3b8" }}>
                    ID: {c.id}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 1.5 }}>
                <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                  <strong>CPF:</strong> {maskCpf(c.cpf)}
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                  <strong>Telefone:</strong> {maskTelefone(c.telefone)}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <ActionButtons
                  item={c}
                  onView={handleView}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </Box>
            </CardContent>
          </Card>
        ))}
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

export default ClienteList;