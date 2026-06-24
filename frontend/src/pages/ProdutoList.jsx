import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table, TableBody, TableCell, TableHead, TableRow,
  Paper, Button, Card, CardContent, Typography, Box, Chip
} from '@mui/material';
import { Add } from '@mui/icons-material';
import PageLayout from "../components/common/PageLayout";
import ActionButtons from "../components/common/ActionButtons";
import ProdutoFilters from '../components/common/ProdutoFilters';
import Pagination from '../components/common/Pagination';
import { produtoService } from '../services/produtoService';
import showSnackbar from '../utils/snackbar';
import showConfirm from '../utils/confirm';

function ProdutoList() {
  const navigate = useNavigate();

  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({ skip: 0, limit: 3, currentPage: 1 });
  const [hasItems, setHasItems] = useState(true);

  const handleView = (produto) => navigate(`/produto/view/${produto.id}`);
  const handleEdit = (produto) => navigate(`/produto/edit/${produto.id}`);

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

  const handleDelete = (produto) => {
    showConfirm(
      'Excluir Produto',
      `Tem certeza que deseja excluir o produto "${produto.nome}"?`,
      async () => {
        try {
          await produtoService.delete(produto.id);
          showSnackbar('Produto excluído com sucesso!', 'success');
          setProdutos(prev => prev.filter(p => p.id !== produto.id));
        } catch {
          showSnackbar('Erro ao excluir produto', 'error');
        }
      }
    );
  };

  useEffect(() => {
    const loadProdutos = async () => {
      try {
        setLoading(true);
        const params = { skip: pagination.skip, limit: pagination.limit, ...filters };
        const response = await produtoService.list(params);
        const produtosData = Array.isArray(response) ? response : response.data || [];
        setProdutos(produtosData);
        setHasItems(produtosData.length > 0);
      } catch {
        showSnackbar('Erro ao carregar produtos', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProdutos();
  }, [pagination.skip, pagination.limit, filters]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const getInitials = (nome) =>
    nome.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

  const actions = (
    <Button
      variant="contained"
      onClick={() => navigate('/produto')}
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
      Novo produto
    </Button>
  );

  return (
    <PageLayout title="Produtos" actions={actions}>

      <Box sx={{ mb: 2 }}>
        <ProdutoFilters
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
                {["#", "Foto", "Produto", "Descrição", "Valor", "Ações"].map((h) => (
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
              {produtos.map((produto, i) => (
                <TableRow
                  key={produto.id}
                  sx={{
                    "&:hover": { bgcolor: "#f8fafc" },
                    borderBottom: i < produtos.length - 1 ? "0.5px solid #f1f5f9" : "none",
                  }}
                >
                  <TableCell sx={{ color: "#94a3b8", fontSize: 13, width: 50 }}>
                    {produto.id}
                  </TableCell>

                  <TableCell>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        overflow: 'hidden',
                        bgcolor: "#f59e0b22",
                        border: "0.5px solid #f59e0b44",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {produto.foto ? (
                        <img
                          src={produto.foto}
                          alt={produto.nome}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      ) : (
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#f59e0b" }}>
                          {getInitials(produto.nome)}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>

                  <TableCell>
                    <Typography sx={{ fontWeight: 500, fontSize: 14, color: "#1e293b" }}>
                      {produto.nome}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: "#64748b",
                        maxWidth: 250,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {produto.descricao}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={formatCurrency(produto.valor_unitario)}
                      size="small"
                      sx={{ bgcolor: "#d1fae5", color: "#065f46", fontWeight: 600, fontSize: 12, border: "none" }}
                    />
                  </TableCell>

                  <TableCell>
                    <ActionButtons
                      onView={handleView}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      item={produto}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 1.5 }}>
          {produtos.length} produto{produtos.length !== 1 ? "s" : ""} encontrado{produtos.length !== 1 ? "s" : ""}
        </Typography>
      </Box>

      {/* Mobile */}
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>
        {produtos.map((produto) => (
          <Card key={produto.id} elevation={0} sx={{ mb: 1.5, border: "0.5px solid #e2e8f0", borderRadius: 2 }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    overflow: 'hidden',
                    bgcolor: "#f59e0b22",
                    border: "0.5px solid #f59e0b44",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {produto.foto ? (
                    <img
                      src={produto.foto}
                      alt={produto.nome}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#f59e0b" }}>
                      {getInitials(produto.nome)}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 500, fontSize: 14, color: "#1e293b" }}>
                    {produto.nome}
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: "#94a3b8" }}>
                    ID: {produto.id}
                  </Typography>
                </Box>
                <Chip
                  label={formatCurrency(produto.valor_unitario)}
                  size="small"
                  sx={{ bgcolor: "#d1fae5", color: "#065f46", fontWeight: 600, fontSize: 11 }}
                />
              </Box>

              <Typography sx={{ fontSize: 13, color: "#64748b", mb: 1.5 }}>
                {produto.descricao}
              </Typography>

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <ActionButtons
                  item={produto}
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

export default ProdutoList;