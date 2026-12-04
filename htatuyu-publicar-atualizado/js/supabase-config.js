/* Hotel Tatuyu: ligação com o banco central (Supabase).
   No Supabase: Project Settings > API (ou "Connect"). Copie:
     - Project URL ............ em url
     - anon public key ........ em anonKey   (é a chave PÚBLICA, feita para ficar no site)
   NUNCA coloque aqui a chave "service_role": ela é secreta e dá acesso total ao banco.
   Enquanto estiver com "COLE_AQUI", o app funciona no modo demonstração (dados só no navegador). */
window.TATUYU_SUPABASE={
  url:'COLE_AQUI_A_PROJECT_URL',
  anonKey:'COLE_AQUI_A_ANON_KEY'
};
