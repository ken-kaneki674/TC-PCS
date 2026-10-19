// frontend/src/views/HomeView.vue
<script setup>
import { onMounted, ref } from 'vue';

const users = ref([]);

onMounted(async () => {
  const res = await fetch('http://localhost:5000/api/users');
  users.value = await res.json();
});
</script>

<template>
  <div>
    <h1>Utilisateurs</h1>
    <ul>
      <li v-for="u in users" :key="u.id">{{ u.name }}</li>
    </ul>
  </div>
</template>
