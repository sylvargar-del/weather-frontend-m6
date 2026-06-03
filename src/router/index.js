import CatalogoClimaView from '@/views/CatalogoClimaView.vue'
import HomeView from '@/views/HomeView.vue'
import ProductoView from '@/views/ProductoView.vue'
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/catalogo',
    name: 'catalogo',
    component: CatalogoClimaView
  },
  {
    path: '/producto/:id',
    name: 'producto',
    component: ProductoView,
    props: true
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
