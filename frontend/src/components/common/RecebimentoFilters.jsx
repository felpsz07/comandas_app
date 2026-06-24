import { useState } from 'react';
import { TextField, Box, Button, Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';
import { Clear, FilterList } from '@mui/icons-material';

// Filtro 100% client-side: não chama a API, apenas filtra o array
// de comandas abertas que o RecebimentoList já carregou em memória.
const RecebimentoFilters = ({ onFilter, onClear }) => {
  const [filters, setFilters] = useState({
    comanda: '',
    cliente: '',
  });

  const handleInputChange = (field) => (event) => {
    const novosFilters = { ...filters, [field]: event.target.value };
    setFilters(novosFilters);
    // aplica em tempo real, sem precisar clicar em "Filtrar"
    onFilter(novosFilters);
  };

  const handleClear = () => {
    const limpos = { comanda: '', cliente: '' };
    setFilters(limpos);
    onClear();
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '');

  return (
    <Accordion>
      <AccordionSummary expandIcon={<FilterList />}>
        <Typography variant="h6" component="div">
          Opções de Filtros {hasActiveFilters && '(ativos)'}
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Box sx={{ width: '100%' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2 }}>
            <Box>
              <TextField
                fullWidth
                label="Número da Comanda"
                value={filters.comanda}
                onChange={handleInputChange('comanda')}
                placeholder="Buscar por comanda..."
                size="small"
              />
            </Box>
            <Box>
              <TextField
                fullWidth
                label="Cliente"
                value={filters.cliente}
                onChange={handleInputChange('cliente')}
                placeholder="Buscar por nome do cliente..."
                size="small"
              />
            </Box>
            <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, display: 'flex', gap: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
              <Button
                variant="outlined"
                startIcon={<Clear />}
                onClick={handleClear}
                disabled={!hasActiveFilters}
                size="small"
              >
                Limpar
              </Button>
            </Box>
          </Box>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
};

export default RecebimentoFilters;