<script setup>
import { onMounted, ref } from 'vue'
import axios from 'axios'
import api from '../services/api'

const estados = ref([])
const loadingEstados = ref(false)
const erroEstados = ref('')
const estadoSelecionado = ref(null)
const municipios = ref([])
const loadingMunicipios = ref(false)

async function carregarEstados() {
  loadingEstados.value = true
  erroEstados.value = ''
  try {
    const { data } = await axios.get('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome')
    estados.value = data
  } catch {
    erroEstados.value = 'Não foi possível carregar os estados do IBGE.'
  } finally {
    loadingEstados.value = false
  }
}

async function carregarMunicipios() {
  municipios.value = []
  if (!estadoSelecionado.value) return
  loadingMunicipios.value = true
  try {
    const { data } = await axios.get(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${estadoSelecionado.value}/municipios`)
    municipios.value = data
  } catch {
    erroEstados.value = 'Não foi possível carregar os municípios.'
  } finally {
    loadingMunicipios.value = false
  }
}

onMounted(carregarEstados)
</script>

<template>
  <div>
    <v-card class="mb-6" elevation="1">
      <v-card-text>
        <h1 class="text-h4 mb-2">Bem-vindo à Biblioteca</h1>
        <p class="text-body-1 text-medium-emphasis">Gerencie o acervo e as categorias em um só lugar.</p>
      </v-card-text>
    </v-card>

    <v-row>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Livros</v-card-title>
          <v-card-text>Cadastro completo do acervo, com categoria, ISBN, ano, páginas e disponibilidade.</v-card-text>
          <v-card-actions>
            <v-btn color="primary" variant="text" to="/livros">Acessar</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Categorias</v-card-title>
          <v-card-text>Organize os livros em categorias temáticas reutilizáveis.</v-card-text>
          <v-card-actions>
            <v-btn color="primary" variant="text" to="/categorias">Acessar</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mt-6">
      <v-card-title>Consulta pública integrada — IBGE</v-card-title>
      <v-card-text>
        <v-progress-linear v-if="loadingEstados" indeterminate class="mb-3" />
        <v-alert v-if="erroEstados" type="error" variant="tonal" class="mb-3">{{ erroEstados }}</v-alert>
        <v-select v-model="estadoSelecionado" :items="estados" item-title="nome" item-value="id"
          label="Selecione um estado" :disabled="loadingEstados" @update:modelValue="carregarMunicipios" />
        <v-progress-linear v-if="loadingMunicipios" indeterminate class="mb-3" />
        <v-chip v-for="municipio in municipios.slice(0, 30)" :key="municipio.id"
          class="ma-1" color="primary" variant="tonal">{{ municipio.nome }}</v-chip>
      </v-card-text>
    </v-card>
  </div>
</template>
