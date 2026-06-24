import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table, TableBody, TableCell, TableHead, TableRow,
  Paper, Button, Card, CardContent, Typography, Box, Chip
} from '@mui/material';
import { Add } from '@mui/icons-material';
import PageLayout from "../components/common/PageLayout";
import ActionButtons from "../components/common/ActionButtons";
import FuncionarioFilters from '../components/common/FuncionarioFilters';
import Pagination from '../components/common/Pagination';
import { funcionarioService } from '../services/funcionarioService';
import showSnackbar from '../utils/snackbar';
import showConfirm from '../utils/confirm';
import { useMasks } from '../hooks/useMasks';
import { getGrupoInfo } from '../constants/userGroups';

const getInitials = (nome = '') =>
  nome.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

function FuncionarioList() {
  const navigate = useNavigate();
  const { applyCpfMask, applyPhoneMask } = useMasks();

  const [funcionarios, setFuncionarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({ skip: 0, limit: 3, currentPage: 1 });
  const [hasItems, setHasItems] = useState(true);

  const handleView = (f) => navigate(`/funcionario/view/${f.id}`);
  const handleEdit = (f) => navigate(`/funcionario/edit/${f.id}`);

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

  const handleDelete = (f) => {
    showConfirm(
      'Excluir Funcionário',
      `Tem certeza que deseja excluir o funcionário "${f.nome}"?`,
      async () => {
        try {
          await funcionarioService.delete(f.id);
          showSnackbar('Funcionário excluído com sucesso!', 'success');
          setFuncionarios(prev => prev.filter(item => item.id !== f.id));
        } catch {
          showSnackbar('Erro ao excluir funcionário', 'error');
        }
      }
    );
  };

  useEffect(() => {
    const loadFuncionarios = async () => {
      try {
        setLoading(true);
        const params = { skip: pagination.skip, limit: pagination.limit, ...filters };
        const response = await funcionarioService.list(params);
        const data = Array.isArray(response) ? response : response.data || [];
        setFuncionarios(data);
        setHasItems(data.length > 0);
      } catch {
        showSnackbar('Erro ao carregar funcionários', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadFuncionarios();
  }, [pagination.skip, pagination.limit, filters]);

  const actions = (
    <Button
      variant="contained"
      onClick={() => navigate('/funcionario')}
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
      Novo funcionário
    </Button>
  );

  return (
    <PageLayout title="Funcionários" actions={actions}>

      <Box sx={{ mb: 2 }}>
        <FuncionarioFilters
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
                {["#", "Funcionário", "Matrícula", "CPF", "Telefone", "Grupo", "Ações"].map((h) => (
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
              {funcionarios.map((f, i) => (
                <TableRow
                  key={f.id}
                  sx={{
                    "&:hover": { bgcolor: "#f8fafc" },
                    borderBottom: i < funcionarios.length - 1 ? "0.5px solid #f1f5f9" : "none",
                  }}
                >
                  <TableCell sx={{ color: "#94a3b8", fontSize: 13, width: 50 }}>
                    {f.id}
                  </TableCell>

                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 36, height: 36, borderRadius: '50%',
                          bgcolor: "#1a1f2e11", border: "0.5px solid #1a1f2e33",
                          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}
                      >
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#1a1f2e" }}>
                          {getInitials(f.nome)}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontWeight: 500, fontSize: 14, color: "#1e293b" }}>
                        {f.nome}
                      </Typography>
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 13, color: "#64748b" }}>{f.matricula}</Typography>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 13, color: "#64748b", fontFamily: 'monospace' }}>
                      {applyCpfMask(f.cpf)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontSize: 13, color: "#64748b" }}>
                      {applyPhoneMask(f.telefone)}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={getGrupoInfo(f.grupo).label}
                      color={getGrupoInfo(f.grupo).color}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    <ActionButtons onView={handleView} onEdit={handleEdit} onDelete={handleDelete} item={f} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 1.5 }}>
          {funcionarios.length} funcionário{funcionarios.length !== 1 ? "s" : ""} encontrado{funcionarios.length !== 1 ? "s" : ""}
        </Typography>
      </Box>

      {/* Mobile */}
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>
        {funcionarios.map((f) => (
          <Card key={f.id} elevation={0} sx={{ mb: 1.5, border: "0.5px solid #e2e8f0", borderRadius: 2 }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                <Box
                  sx={{
                    width: 44, height: 44, borderRadius: '50%',
                    bgcolor: "#1a1f2e11", border: "0.5px solid #1a1f2e33",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}
                >
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1a1f2e" }}>
                    {getInitials(f.nome)}
                  </Typography>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: 14, color: "#1e293b" }}>{f.nome}</Typography>
                  <Typography sx={{ fontSize: 12, color: "#94a3b8" }}>Matrícula: {f.matricula}</Typography>
                </Box>

                <Chip
                  label={getGrupoInfo(f.grupo).label}
                  color={getGrupoInfo(f.grupo).color}
                  size="small"
                />
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mb: 1.5 }}>
                <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                  <strong>CPF:</strong> {applyCpfMask(f.cpf)}
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                  <strong>Telefone:</strong> {applyPhoneMask(f.telefone)}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <ActionButtons item={f} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />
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

export default FuncionarioList;