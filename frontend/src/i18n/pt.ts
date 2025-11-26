// src/i18n/pt.ts
import type { Messages } from './en';

export const pt: Messages = {
  EMAIL_REQUIRED: 'Introduz um endereço de email',
  EMAIL_INVALID: 'Introduz um email válido',
  USERNAME_REQUIRED: 'Escolhe um nome de utilizador',
  USERNAME_TOO_SHORT: 'O nome de utilizador deve ter pelo menos 3 caracteres',
  USERNAME_TOO_LONG: 'O nome de utilizador deve ter no máximo 20 caracteres',
  USERNAME_INVALID_CHARS: 'Nome de utilizador inválido. Permitido: a–z 0–9 . _ -',
  USERNAME_ALLOWED_HELP: 'Permitido: a–z, 0–9, ponto, underscore, hífen',
  PASSWORD_REQUIRED: 'Introduz uma palavra-passe',
  PASSWORD_MISMATCH: 'As palavras-passe não coincidem',
  PASSWORD_TOO_SHORT: 'A palavra-passe deve ter pelo menos 6 caracteres',
  LOGIN_FAILED: 'Falha no login.',
  SIGNUP_FAILED: 'Falha ao criar conta.',
  NETWORK_ERROR: 'Erro de rede. O backend está a correr?',
  EMAIL_EXISTS: 'Este email já existe',
  USERNAME_EXISTS: 'Este nome de utilizador já existe',
  ALIAS_REQUIRED: 'Escolhe um alias para jogar',
  ALIAS_SPACES_FORBIDDEN: 'O alias não pode ter espaços',
  ALIAS_SPACES_NOT_ALLOWED: 'Espaços não são permitidos',
  GUEST_FAILED: 'Não foi possível criar convidado.',
  FORGOT_PASSWORD_PLACEHOLDER: 'Recuperação de palavra-passe ainda não implementada.',

  APP_TITLE: 'Storage Room Showdown',

  AUTH_LOGIN_TITLE: 'Storage Room Showdown',
  AUTH_SIGNUP_TITLE: 'Criar conta',
  AUTH_GUEST_TITLE: 'Jogar sem conta',

  AUTH_EMAIL_LABEL_LOGIN: 'Endereço de email',
  AUTH_EMAIL_LABEL_SIGNUP: 'Email',
  AUTH_EMAIL_PLACEHOLDER: 'tu@exemplo.com',

  AUTH_USERNAME_LABEL: 'Nome de utilizador',
  AUTH_USERNAME_PLACEHOLDER: 'o_teu_username',

  AUTH_PASSWORD_LABEL: 'Palavra-passe',
  AUTH_PASSWORD_PLACEHOLDER_LOGIN: '••••••••',

  AUTH_REMEMBER_ME: 'Lembrar-me',
  AUTH_FORGOT_PASSWORD_LINK: 'Esqueceste-te da palavra-passe?',

  AUTH_SIGN_IN_BUTTON: 'Iniciar sessão',
  AUTH_SIGN_IN_WORKING: 'A iniciar sessão…',

  AUTH_OAUTH_DIVIDER: 'ou continua com',
  AUTH_OAUTH_GOOGLE: 'Google',
  AUTH_OAUTH_42: '42',

  AUTH_NO_ACCOUNT_PROMPT: 'Ainda não tens conta?',
  AUTH_NO_ACCOUNT_ACTION: 'Regista-te',
  AUTH_NO_ACCOUNT_ALT_PROMPT: 'Não queres conta?',
  AUTH_NO_ACCOUNT_ALT_ACTION: 'Jogar',

  AUTH_PW1_LABEL: 'Palavra-passe',
  AUTH_PW1_PLACEHOLDER: 'Cria uma palavra-passe',
  AUTH_PW2_LABEL: 'Repete a palavra-passe',
  AUTH_PW2_PLACEHOLDER: 'Repete a palavra-passe',

  AUTH_SIGNUP_SUBMIT_BUTTON: 'Criar conta',
  AUTH_SIGNUP_WORKING: 'A criar conta…',

  AUTH_BACK_TO_SIGN_IN: 'Voltar ao login',

  AUTH_ALIAS_LABEL: 'Alias',
  AUTH_ALIAS_PLACEHOLDER: 'O teu alias',
  AUTH_GUEST_PLAY_BUTTON: 'Jogar',
  AUTH_GUEST_JOINING: 'A entrar…',

  // Dashboard: User summary
  DASHBOARD_AVATAR_ALT: "Avatar",
  DASHBOARD_DEFAULT_USERNAME: "Jogador",
  DASHBOARD_LOGOUT: "Sair",
  DASHBOARD_LOGOUT_TOOLTIP: "Terminar sessão e voltar ao login",
  DASHBOARD_LOGOUT_CONFIRM: "Terminar sessão e voltar ao login?",
  DASHBOARD_LOGOUT_FAILED: "Falha ao terminar sessão — mas o cookie foi removido mesmo assim",

  // Dashboard: Sections
  DASHBOARD_LATEST_TOURNAMENT: "Último torneio",
  DASHBOARD_RECENT_MATCHES: "Partidas recentes",

  // Dashboard: Create lobby
  DASHBOARD_CREATE_LOBBY: "Criar uma sala",
  DASHBOARD_LOBBY_CODE_PLACEHOLDER: "Código da sala",
  DASHBOARD_GENERATE_CODE: "Gerar novo código",
  DASHBOARD_COPY_CODE: "Copiar código",
  DASHBOARD_START_LOBBY: "Iniciar sala",
  DASHBOARD_ALERT_NEED_CODE: "Gere um código de sala primeiro",
  DASHBOARD_ALERT_GO_TO_LOBBY: "Ir para a sala {code}",
  LOBBY_ALREADY_CREATED: "Este lobby já existe!",
  

  // Dashboard: Join lobby
  DASHBOARD_JOIN_LOBBY: "Entrar numa sala",
  DASHBOARD_JOIN_CODE_PLACEHOLDER: "Introduzir código",
  DASHBOARD_JOIN_LOBBY_BTN: "Entrar",
  DASHBOARD_JOIN_CODE_INVALID: "Introduza um código válido (4–8 caracteres)",
  DASHBOARD_ALERT_JOIN_LOBBY: "Entrar na sala {code}",
  LOBBY_DOESNT_EXIST: "Este lobby não existe!",

  // Dashboard: Local play
  DASHBOARD_LOCAL_PLAY: "Jogo local",
  DASHBOARD_PLAY_TO: "Jogar até",
  DASHBOARD_DIFFICULTY: "Dificuldade",
  DASHBOARD_DIFFICULTY_EASY: "Fácil",
  DASHBOARD_DIFFICULTY_MEDIUM: "Médio",
  DASHBOARD_DIFFICULTY_HARD: "Difícil",
  DASHBOARD_LOCAL_START: "Iniciar jogo local",
  DASHBOARD_LOCAL_ALERT: "Iniciar jogo local → até {playTo}, dificuldade {difficulty}",

  // Lobby: Header
  LOBBY_TITLE: "Sala",
  LOBBY_CODE_PREFIX: "Código: {code}",
  LOBBY_NO_CODE: "Sem código (local/dev)",

  // Lobby: Buttons / Actions
  LOBBY_COPY_CODE: "Copiar código",
  LOBBY_LEAVE: "Sair",

  // Lobby: Players list
  LOBBY_PLAYERS: "Jogadores",
  LOBBY_HOST_TAG: "ANFITRIÃO",

  // Lobby: Settings
  LOBBY_PLAY_TO: "Jogar até",
  LOBBY_DIFFICULTY: "Dificuldade",
  LOBBY_DIFF_EASY: "Fácil",
  LOBBY_DIFF_MEDIUM: "Médio",
  LOBBY_DIFF_HARD: "Difícil",

  // Lobby: Start validation
  LOBBY_NEED_TWO_PLAYERS: "São necessários pelo menos 2 jogadores para começar",
  LOBBY_WAS_CLOSED: "O lobby foi fechado. Voltando ao dashboard…",
  PLAYER_GOT_DISCONNECTED: "Perdeu a conexão ao jogo. Voltando ao dashboard…",

  // User: avatar & alias
  USER_AVATAR_ALT: "Avatar do utilizador",
  USER_CHANGE_AVATAR_ARIA: "Alterar avatar",
  USER_CHANGE_AVATAR_ALERT: "Clique em alterar avatar (TODO: integrar upload no backend)",
  USER_DEFAULT_ALIAS: "Jogador",
  USER_ALIAS_EDIT_TOOLTIP: "Editar alias",
  USER_ALIAS_PLACEHOLDER_NEW: "Novo alias",
  USER_ALIAS_SAVE: "Guardar",
  USER_ALIAS_CANCEL: "Cancelar",
  USER_ALIAS_EMPTY_ERROR: "O alias não pode ficar vazio",

  // User: actions
  USER_CHANGE_PASSWORD_BUTTON: "Alterar palavra-passe",
  USER_DELETE_MY_ACCOUNT_BUTTON: "Eliminar a minha conta",

  // User: password section
  USER_PW_SECTION_TITLE: "Alterar palavra-passe",
  USER_PASSWORD_CURRENT_PLACEHOLDER: "Palavra-passe atual",
  USER_PASSWORD_NEW_PLACEHOLDER: "Nova palavra-passe",
  USER_PASSWORD_NEW_REPEAT_PLACEHOLDER: "Repetir nova palavra-passe",
  USER_PASSWORD_UPDATE_BUTTON: "Atualizar palavra-passe",
  USER_PASSWORD_MISMATCH_ERROR: "As palavras-passe não coincidem",
  USER_PASSWORD_UPDATED_MOCK: "Palavra-passe atualizada (simulação)",

  // User: delete account section
  USER_DELETE_SECTION_TITLE: "Eliminar conta",
  USER_DELETE_WARN_TEXT: "Esta ação é permanente. Os teus dados e histórico serão removidos.",
  USER_DELETE_CONFIRM_PLACEHOLDER: "Escreve DELETE para confirmar",
  USER_DELETE_CONFIRM_BUTTON: "Eliminar conta",
  USER_DELETE_CONFIRM_ERROR: "Escreve DELETE para confirmar",
  USER_DELETE_REQUESTED_MOCK: "Pedido de eliminação de conta enviado (simulação)",

  // User: history section
  USER_HISTORY_SECTION_TITLE: "Histórico completo de jogos e torneios",
  USER_HISTORY_HEADER_DATE: "Data",
  USER_HISTORY_HEADER_TYPE: "Tipo",
  USER_HISTORY_HEADER_OPP_OR_TOURNAMENT: "Adversário / Torneio",
  USER_HISTORY_HEADER_RESULT: "Resultado",
  USER_HISTORY_TYPE_MATCH: "Partida",
  USER_HISTORY_TYPE_TOURNAMENT: "Torneio",


  // + translated dashboard / lobby / user keys…
  LANGUAGE_LABEL: 'Idioma',
  LANGUAGE_EN: 'English',
  LANGUAGE_PT: 'Português',
  LANGUAGE_FA: 'فارسی',
};
