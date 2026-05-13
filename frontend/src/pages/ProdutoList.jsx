import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Button, Card,
  CardContent, Typography, Box, Chip
} from '@mui/material';

import { Add } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PageLayout from "../components/common/PageLayout";
import ActionButtons from "../components/common/ActionButtons";

function ProdutoList() {
  const navigate = useNavigate();

  const produtos = [
    { id: 1, nome: 'Hambúrguer Clássico', descricao: 'Pão, carne, alface, tomate, queijo', valor_unitario: 25.90 },
    { id: 2, nome: 'Batata Frita',         descricao: 'Porção média de batata crocante',   valor_unitario: 12.50 },
    { id: 3, nome: 'Refrigerante',         descricao: 'Lata 350ml',                        valor_unitario: 8.00  },
  ];

  const formatCurrency = (value) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const getInitials = (nome) => nome.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

  const handleView   = (produto) => console.log("Visualizar:", produto);
  const handleEdit   = (produto) => navigate(`/produto/${produto.id}`);
  const handleDelete = (produto) => console.log("Excluir:", produto);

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

      {/* Desktop */}
      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <Paper
          elevation={0}
          sx={{ border: "0.5px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                {["#", "Produto", "Descrição", "Valor", "Ações"].map((h) => (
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
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: 2,
                          bgcolor: "#f59e0b22",
                          border: "0.5px solid #f59e0b44",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#f59e0b" }}>
                          {getInitials(produto.nome)}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontWeight: 500, fontSize: 14, color: "#1e293b" }}>
                        {produto.nome}
                      </Typography>
                    </Box>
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
                      sx={{
                        bgcolor: "#d1fae5",
                        color: "#065f46",
                        fontWeight: 600,
                        fontSize: 12,
                        border: "none",
                      }}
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
          <Card
            key={produto.id}
            elevation={0}
            sx={{ mb: 1.5, border: "0.5px solid #e2e8f0", borderRadius: 2 }}
          >
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    bgcolor: "#f59e0b22",
                    border: "0.5px solid #f59e0b44",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#f59e0b" }}>
                    {getInitials(produto.nome)}
                  </Typography>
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
    </PageLayout>
  );
}

export default ProdutoList;