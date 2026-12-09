<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const form = ref({ email: '', password: '' })
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  if (!form.value.email || !form.value.password) {
    error.value = 'Informe o e-mail e a senha.'
    return
  }
  loading.value = true
  try {
    const response = await api.post('/auth/login', form.value)
    auth.login(response.data)
    router.push(route.query.redirect || '/')
  } catch (err) {
    error.value = err.response?.data?.message || 'Não foi possível entrar.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-main class="d-flex align-center justify-center bg-blue-grey-lighten-5 min-h-screen">
    <v-card width="420" max-width="92vw" elevation="8" class="pa-4 pa-sm-6">
      <v-card-title class="text-h5 text-center mb-2">Biblioteca Acadêmica</v-card-title>
      <v-card-subtitle class="text-center mb-4">Entre com sua conta</v-card-subtitle>
      <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
      <v-form @submit.prevent="submit">
        <v-text-field v-model="form.email" label="E-mail" prepend-inner-icon="mdi-email"
          type="email" :rules="[v => !!v || 'E-mail obrigatório']" />
        <v-text-field v-model="form.password" label="Senha" prepend-inner-icon="mdi-lock"
          type="password" :rules="[v => !!v || 'Senha obrigatória']" />
        <v-btn type="submit" color="primary" block size="large" :loading="loading">
          Entrar
        </v-btn>
      </v-form>
      <v-divider class="my-4" />
      <div class="text-caption text-medium-emphasis text-center">
        Usuário teste: admin@biblioteca.com<br />Senha: Admin123!
      </div>
    </v-card>
  </v-main>
</template>
