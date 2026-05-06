import { createRouter, createWebHistory } from 'vue-router'
import BeanList from '../views/BeanList.vue'
import BeanForm from '../views/BeanForm.vue'
import BeanDetail from '../views/BeanDetail.vue'
import BrewForm from '../views/BrewForm.vue'

const routes = [
  { path: '/', name: 'BeanList', component: BeanList },
  { path: '/bean/add', name: 'BeanAdd', component: BeanForm },
  { path: '/bean/edit/:id', name: 'BeanEdit', component: BeanForm },
  { path: '/bean/detail/:id', name: 'BeanDetail', component: BeanDetail },
  { path: '/brew/add', name: 'BrewAdd', component: BrewForm }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router