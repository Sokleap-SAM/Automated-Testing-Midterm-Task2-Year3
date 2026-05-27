import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import PostsView from '@/views/PostsView.vue'
import PostDetailView from '@/views/PostDetailView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/posts' },
    { path: '/login', component: LoginView },
    { path: '/register', component: RegisterView },
    { path: '/posts', component: PostsView },
    { path: '/posts/:id', component: PostDetailView },
    { path: '/:pathMatch(.*)*', component: NotFoundView },
  ],
})

export default router
