import { useState } from 'react';
import {
  Box, TextField, Button, MenuItem, Collapse, Typography
} from '@mui/material';
import { FilterList, Clear } from '@mui/icons-material';
import { GRUPO_OPTIONS } from '../../constants/funcionarioEnum';

function FuncionarioFilters({ onFilter, onClear, filters }) {
  const [open, setOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    nome: '',
    matricula: '',
    cpf: '',
    grupo: '',
  });

  const handleChange = (field) => (e) => {
    setLocalFilters(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleFilter = () => {
    const active = Object.fromEntries(
      Object.entries(localFilters).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    onFilter(active);
  };

  const handleClear = () => {
    setLocalFilters({ nome: '', matricula: '', cpf: '', grupo: '' });
    onClear();
  };

  const hasActiveFilters = Object.values(filters || {}).some(v => v !== '' && v != null);

  const fieldSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      fontSize: 13,
      "&.Mui-focused fieldset": { borderColor: "#1a1f2e" },
    },
    "& .MuiInputLabel-root.Mui-focused": { color: "#1a1f2e" },
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Button
          size="small"
          startIcon={<FilterList />}
          onClick={() => setOpen(prev => !prev)}
          sx={{
            color: hasActiveFilters ? "#1a1f2e" : "#64748b",
            fontWeight: hasActiveFilters ? 700 : 400,
            fontSize: 13,
            borderRadius: 2,
            border: hasActiveFilters ? "1px solid #1a1f2e" : "1px solid #e2e8f0",
            px: 1.5,
            bgcolor: hasActiveFilters ? "#f1f5f9" : "transparent",
            "&:hover": { bgcolor: "#f1f5f9" },
          }}
        >
          Filtros {hasActiveFilters && '(ativo)'}
        </Button>

        {hasActiveFilters && (
          <Button
            size="small"
            startIcon={<Clear />}
            onClick={handleClear}
            sx={{ color: "#ef4444", fontSize: 12, borderRadius: 2, "&:hover": { bgcolor: "#fef2f2" } }}
          >
            Limpar
          </Button>
        )}
      </Box>

      <Collapse in={open}>
        <Box
          sx={{
            mt: 1.5,
            p: 2,
            border: "0.5px solid #e2e8f0",
            borderRadius: 2,
            bgcolor: "#f8fafc",
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 1.5,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: "#94a3b8", mb: 0.5 }}>Nome</Typography>
            <TextField
              size="small"
              fullWidth
              placeholder="Buscar por nome"
              value={localFilters.nome}
              onChange={handleChange('nome')}
              sx={fieldSx}
            />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: "#94a3b8", mb: 0.5 }}>Matrícula</Typography>
            <TextField
              size="small"
              fullWidth
              placeholder="Buscar por matrícula"
              value={localFilters.matricula}
              onChange={handleChange('matricula')}
              sx={fieldSx}
            />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: "#94a3b8", mb: 0.5 }}>CPF</Typography>
            <TextField
              size="small"
              fullWidth
              placeholder="000.000.000-00"
              value={localFilters.cpf}
              onChange={handleChange('cpf')}
              sx={fieldSx}
            />
          </Box>

          <Box>
            <Typography sx={{ fontSize: 11, fontWeight: 500, color: "#94a3b8", mb: 0.5 }}>Grupo</Typography>
            <TextField
              select
              size="small"
              fullWidth
              value={localFilters.grupo}
              onChange={handleChange('grupo')}
              sx={fieldSx}
            >
              <MenuItem value=""><em>Todos</em></MenuItem>
              {GRUPO_OPTIONS.map(opt => (
                <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
              ))}
            </TextField>
          </Box>

          <Box sx={{ gridColumn: { xs: '1', sm: '1 / -1' }, display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 0.5 }}>
            <Button
              size="small"
              onClick={handleClear}
              sx={{ color: "#64748b", borderRadius: 2, fontSize: 12, "&:hover": { bgcolor: "#f1f5f9" } }}
            >
              Limpar
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={handleFilter}
              sx={{
                bgcolor: "#1a1f2e",
                borderRadius: 2,
                fontSize: 12,
                fontWeight: 600,
                "&:hover": { bgcolor: "#f59e0b", color: "#1a1f2e" },
              }}
            >
              Aplicar filtros
            </Button>
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
}

export default FuncionarioFilters;