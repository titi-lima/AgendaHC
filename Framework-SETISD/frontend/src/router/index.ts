import { createRouter, createWebHistory, NavigationGuardNext } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import Login from '../views/Login.vue';
import Configuracoes from '../views/Configuracoes.vue';
import Fila from '../views/Fila.vue';
import Painel from '../views/Painel.vue';
import Regras from '../views/Regras.vue';

const routes = [
  {
    path: '/',
    redirect: '/fila',
  },
  {
    path: '/fila',
    name: 'Fila',
    component: Fila,
    meta: { requiresAuth: true, titulo: 'Fila de marcação', permissao: 'fila.ver' },
  },
  {
    path: '/painel',
    name: 'Painel',
    component: Painel,
    meta: { requiresAuth: true, titulo: 'Painel da gestão', permissao: 'painel.ver' },
  },
  {
    path: '/regras',
    name: 'Regras',
    component: Regras,
    meta: { requiresAuth: true, titulo: 'Regras de prioridade', permissao: 'regras.ver' },
  },
  {
    path: '/configuracoes',
    name: 'Configuracoes',
    component: Configuracoes,
    meta: { requiresAuth: true, titulo: 'Usuários e perfis', permissao: 'usuarios.gerenciar' },
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { layout: 'LoginLayout' },
  },
  {
    path: '/:caminho(.*)*',
    redirect: '/fila',
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  linkActiveClass: 'nav-ativo',
  linkExactActiveClass: 'nav-ativo',
});

router.beforeEach(async (to, _from, next: NavigationGuardNext) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login' });
    return;
  }
  if (to.meta.requiresAuth && !authStore.user) {
    await authStore.fetchUser();
    if (!authStore.isAuthenticated) {
      next({ name: 'Login' });
      return;
    }
  }
  const permissao = to.meta.permissao as string | undefined;
  if (permissao && !authStore.pode(permissao)) {
    const inicio = authStore.rotaInicial();
    if (inicio === to.path) next(false);
    else next(inicio);
    return;
  }
  next();
});

export default router;
