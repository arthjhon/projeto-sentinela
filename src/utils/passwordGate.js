/**
 * Senha temporária ainda não trocada. Lido do perfil salvo (profiles.must_change_password),
 * não de estado da tela: vale também depois de um reload ou entrando direto em /admin.
 * O banco aplica a mesma regra (current_user_role() devolve NULL enquanto o flag for true).
 */
export function exigeTrocaDeSenha(isAuthenticated, user) {
  return Boolean(isAuthenticated && user?.must_change_password);
}
