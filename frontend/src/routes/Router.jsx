import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import RestrictedRoute from "./RestrictedRoute";

const Dashboard         = lazy(() => import("../pages/Dashboard"));
const ProdutoList       = lazy(() => import("../pages/ProdutoList"));
const ProdutoForm       = lazy(() => import("../pages/ProdutoForm"));
const ProdutoListPublic = lazy(() => import("../pages/ProdutoListPublic"));
const FuncionarioList   = lazy(() => import("../pages/FuncionarioList"));
const FuncionarioForm   = lazy(() => import("../pages/FuncionarioForm"));
const ClienteList       = lazy(() => import("../pages/ClienteList"));
const ClienteForm       = lazy(() => import("../pages/ClienteForm"));
const LoginForm         = lazy(() => import("../components/forms/LoginForm"));
const ComandaList        = lazy(() => import("../pages/ComandaList"));
const ComandaForm        = lazy(() => import("../pages/ComandaForm"));
const ComandaConsumoForm = lazy(() => import("../pages/ComandaConsumoForm"));
const RecebimentoList     = lazy(() => import("../pages/RecebimentoList"));
const RecebimentoForm = lazy(() => import("../pages/RecebimentoForm"));
const NotFound          = lazy(() => import("../pages/NotFound")); 

const Loading = () => <div>Carregando...</div>;

const AppRoutes = () => {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>

        {/* Redireciona a rota raiz para a página de login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Rotas públicas */}
        <Route path="/produtos/publica" element={<ProdutoListPublic />} />

        {/* Rotas restritas - somente se não estiver logado */}
        <Route
          path="/login"
          element={
            <RestrictedRoute>
              <LoginForm />
            </RestrictedRoute>
          }
        />

        {/* Rotas protegidas */}
        <Route path="/home" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

        {/* Produtos */}
        <Route path="/produtos"          element={<PrivateRoute><ProdutoList /></PrivateRoute>} />
        <Route path="/produto"           element={<PrivateRoute><ProdutoForm /></PrivateRoute>} />
        <Route path="/produto/:opr/:id"  element={<PrivateRoute><ProdutoForm /></PrivateRoute>} />

        {/* Funcionários */}
        <Route path="/funcionarios"            element={<PrivateRoute allowedGroups={[1]}><FuncionarioList /></PrivateRoute>} />
        <Route path="/funcionario"             element={<PrivateRoute allowedGroups={[1]}><FuncionarioForm /></PrivateRoute>} />
        <Route path="/funcionario/:opr/:id"    element={<PrivateRoute allowedGroups={[1]}><FuncionarioForm /></PrivateRoute>} />

        {/* Clientes */}
        <Route path="/clientes"          element={<PrivateRoute><ClienteList /></PrivateRoute>} />
        <Route path="/cliente"           element={<PrivateRoute><ClienteForm /></PrivateRoute>} />
        <Route path="/cliente/:opr/:id"  element={<PrivateRoute><ClienteForm /></PrivateRoute>} />
        
        {/* Comandas */}
        <Route path="/comandas" element={<PrivateRoute><ComandaList /></PrivateRoute>} />
        <Route path="/comanda" element={<PrivateRoute><ComandaForm /></PrivateRoute>} />
        <Route path="/comanda/:opr/:id" element={<PrivateRoute><ComandaForm /></PrivateRoute>} />
        <Route path="/comanda/consumo/:id" element={<PrivateRoute><ComandaConsumoForm /></PrivateRoute>} />

        {/* Recebimentos */}
        <Route path="/recebimentos" element={<PrivateRoute><RecebimentoList /></PrivateRoute>} />
        <Route path="/recebimento" element={<PrivateRoute><RecebimentoForm /></PrivateRoute>} />
        <Route path="/recebimento/:id" element={<PrivateRoute><RecebimentoForm /></PrivateRoute>} />
        <Route path="/recebimento/conferir/:ids" element={<PrivateRoute><RecebimentoForm /></PrivateRoute>} /> 


        {/* Sempre por último */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </Suspense>
  );
};

export default AppRoutes;