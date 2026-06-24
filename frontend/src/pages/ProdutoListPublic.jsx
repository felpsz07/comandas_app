import { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import PageLayout from "../components/common/PageLayout";
import ProdutoFilters from '../components/common/ProdutoFilters';
import Pagination from '../components/common/Pagination';
import { produtoService } from '../services/produtoService';

function ProdutoListPublic() {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({ skip: 0, limit: 8, currentPage: 1 });
  const [hasItems, setHasItems] = useState(true);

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

  const formatCurrency = (value) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const getInitials = (nome) =>
    nome.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

  useEffect(() => {
    const loadProdutos = async () => {
      try {
        setLoading(true);
        const params = { skip: pagination.skip, limit: pagination.limit, ...filters };
        const response = await produtoService.listPublic(params);
        const produtosData = Array.isArray(response) ? response : response.data || [];
        setProdutos(produtosData);
        setHasItems(produtosData.length > 0);
      } catch {
        console.error('Erro ao carregar produtos públicos');
      } finally {
        setLoading(false);
      }
    };
    loadProdutos();
  }, [pagination.skip, pagination.limit, filters]);

  return (
    <PageLayout title="Cardápio">

      <Box sx={{ mb: 2 }}>
        <ProdutoFilters
          onFilter={handleFilter}
          onClear={handleClearFilters}
          filters={filters}
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)'
          },
          gap: 2,
          mt: 2,
        }}
      >
        {produtos.map((produto) => (
          <Card
            key={produto.id}
            elevation={0}
            sx={{
              border: "0.5px solid #e2e8f0",
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-3px)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                borderColor: '#f59e0b44',
              }
            }}
          >
            {/* Foto */}
            <Box
              sx={{
                height: 140,
                bgcolor: "#f59e0b11",
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderBottom: "0.5px solid #e2e8f0",
                overflow: 'hidden',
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
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    bgcolor: "#f59e0b22",
                    border: "0.5px solid #f59e0b44",
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography sx={{ fontSize: 16, fontWeight: 700, color: "#f59e0b" }}>
                    {getInitials(produto.nome)}
                  </Typography>
                </Box>
              )}
            </Box>

            <CardContent sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 14, color: "#1e293b" }}>
                {produto.nome}
              </Typography>

              <Typography
                sx={{
                  fontSize: 12,
                  color: "#64748b",
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  flexGrow: 1,
                }}
              >
                {produto.descricao}
              </Typography>

              <Chip
                label={formatCurrency(produto.valor_unitario)}
                size="small"
                sx={{
                  bgcolor: "#d1fae5",
                  color: "#065f46",
                  fontWeight: 600,
                  fontSize: 12,
                  border: "none",
                  alignSelf: 'flex-start',
                  mt: 0.5,
                }}
              />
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

export default ProdutoListPublic;