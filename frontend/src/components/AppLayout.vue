<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const drawer = ref(true)
const router = useRouter()
const auth = useAuthStore()

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <v-layout>
    <v-app-bar color="primary" density="comfortable">
      <v-app-bar-nav-icon @click="drawer = !drawer" />
      <v-app-bar-title>Biblioteca Acadêmica</v-app-bar-title>
      <v-spacer />
      <span class="d-none d-sm-inline mr-3">{{ auth.user?.nome }}</span>
      <v-btn variant="text" prepend-icon="mdi-logout" @click="logout">Sair</v-btn>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" :permanent="$vuetify.display.mdAndUp" temporary>
      <v-list nav>
        <v-list-item prepend-icon="mdi-home" title="Início" to="/" />
        <v-list-item prepend-icon="mdi-book-open-page-variant" title="Livros" to="/livros" />
        <v-list-item prepend-icon="mdi-tag-multiple" title="Categorias" to="/categorias" />
      </v-list>
    </v-navigation-drawer>

    <v-main class="bg-grey-lighten-4">
      <v-container class="page-container pa-4 pa-sm-6">
        <router-view />
      </v-container>
    </v-main>
  </v-layout>
</template>
