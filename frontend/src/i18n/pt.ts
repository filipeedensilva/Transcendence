import type { Messages } from './en';

export const pt: Messages = {
  EMAIL_REQUIRED: 'Introduz um endereço de email',
  EMAIL_INVALID: 'Introduz um email válido',
  USERNAME_REQUIRED: 'Escolhe um nome de utilizador',
  USERNAME_TOO_SHORT: 'O nome de utilizador deve ter pelo menos 3 caracteres',
  USERNAME_TOO_LONG: 'O nome de utilizador deve ter no máximo 20 caracteres',
  USERNAME_INVALID_CHARS: 'Nome de utilizador inválido. Permitido: a–z 0–9 . _ -',
  USERNAME_ALLOWED_HELP: 'Permitido: a–z, 0–9, ponto, underscore e hífen',
  PASSWORD_REQUIRED: 'Introduz uma palavra-passe',
  PASSWORD_MISMATCH: 'As palavras-passe não coincidem',
  PASSWORD_TOO_SHORT: 'A palavra-passe deve ter pelo menos 8 caracteres',
  PASSWORD_TOO_BIG: 'A palavra-passe deve ter no máximo 72 caracteres',
  PASSWORD_INVALID: 'A palavra-passe deve conter apenas caracteres padrão do teclado',
  LOGIN_FAILED: 'Falha no início de sessão.',
  SIGNUP_FAILED: 'Falha ao criar conta.',
  NETWORK_ERROR: 'Erro de rede. O servidor está a correr?',
  EMAIL_EXISTS: 'Este email já está registado',
  USERNAME_EXISTS: 'Este nome de utilizador já está registado',
  ALIAS_REQUIRED: 'Escolhe um alias para jogar',
  ALIAS_SPACES_FORBIDDEN: 'O alias não pode ter espaços',
  ALIAS_SPACES_NOT_ALLOWED: 'Espaços não são permitidos',
  GUEST_FAILED: 'Não foi possível criar jogador convidado.',
  FORGOT_PASSWORD_PLACEHOLDER: 'Recuperação de palavra-passe ainda não implementada.',

  APP_TITLE: 'Storage Room Showdown',

  AUTH_LOGIN_TITLE: 'Storage Room Showdown',
  AUTH_SIGNUP_TITLE: 'Criar conta',
  AUTH_GUEST_TITLE: 'Jogar sem conta',

  AUTH_EMAIL_LABEL_LOGIN: 'Endereço de email',
  AUTH_EMAIL_LABEL_SIGNUP: 'Email',
  AUTH_EMAIL_PLACEHOLDER: 'exemplo@dominio.com',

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
  AUTH_NO_ACCOUNT_ALT_PROMPT: 'Preferes não criar conta?',
  AUTH_NO_ACCOUNT_ALT_ACTION: 'Jogar',

  AUTH_PW1_LABEL: 'Palavra-passe',
  AUTH_PW1_PLACEHOLDER: 'Cria uma palavra-passe',
  AUTH_PW2_LABEL: 'Repete a palavra-passe',
  AUTH_PW2_PLACEHOLDER: 'Repete a palavra-passe',

  AUTH_SIGNUP_SUBMIT_BUTTON: 'Criar conta',
  AUTH_SIGNUP_WORKING: 'A criar conta…',

  AUTH_BACK_TO_SIGN_IN: 'Voltar ao início de sessão',

  AUTH_ALIAS_LABEL: 'Alias',
  AUTH_ALIAS_PLACEHOLDER: 'O teu alias',
  AUTH_GUEST_PLAY_BUTTON: 'Jogar',
  AUTH_GUEST_JOINING: 'A entrar…',

  // Dashboard: User summary
  DASHBOARD_AVATAR_ALT: 'Avatar',
  DASHBOARD_DEFAULT_USERNAME: 'Jogador',
  DASHBOARD_LOGOUT: 'Sair',
  DASHBOARD_LOGOUT_TOOLTIP: 'Terminar sessão e voltar ao início',
  DASHBOARD_LOGOUT_CONFIRM: 'Terminar sessão e voltar ao ecrã inicial?',
  DASHBOARD_LOGOUT_FAILED: 'Falha ao terminar sessão — o cookie foi removido na mesma',
  DASHBOARD_LOADING_GENERIC: 'A carregar…',
  DASHBOARD_TOURNAMENTS_EMPTY: 'Ainda não participaste em torneios.',
  DASHBOARD_MATCHES_EMPTY: 'Ainda não tens partidas.',
  DASHBOARD_TOURNAMENTS_ERROR: 'Falha ao carregar torneios.',
  DASHBOARD_MATCHES_ERROR: 'Falha ao carregar partidas.',
  DASHBOARD_MATCH_VS_PREFIX: 'vs. {opponent}',
  DASHBOARD_CHIP_W: 'V {count}',
  DASHBOARD_CHIP_L: 'D {count}',

  // Dashboard: Sections
  DASHBOARD_LATEST_TOURNAMENT: 'Último torneio',
  DASHBOARD_RECENT_MATCHES: 'Partidas recentes',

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
  LOBBY_ALERT_ALREADY_IN_TOURNAMENT: "Este lobby encontra-se a meio de um torneio!",

  // Dashboard: Local play
  DASHBOARD_LOCAL_PLAY: 'Jogo local',
  DASHBOARD_PLAY_TO: 'Jogar até',
  DASHBOARD_DIFFICULTY: 'Dificuldade',
  DASHBOARD_DIFFICULTY_EASY: 'Fácil',
  DASHBOARD_DIFFICULTY_MEDIUM: 'Médio',
  DASHBOARD_DIFFICULTY_HARD: 'Difícil',
  DASHBOARD_LOCAL_START: 'Iniciar jogo local',
  DASHBOARD_LOCAL_ALERT: 'Iniciar jogo local → até {playTo}, dificuldade {difficulty}',

  // Lobby
  LOBBY_TITLE: 'Sala',
  LOBBY_CODE_PREFIX: 'Código: {code}',
  LOBBY_NO_CODE: 'Sem código (local/dev)',

  // Lobby: Buttons / Actions
  LOBBY_COPY_CODE: "Copiar código",
  LOBBY_LEAVE: "Sair",
  LOBBY_ALERT_LEAVE: "Se sair, sairá do lobby atual. Quer proceder?",
  LOBBY_ALERT_DESTROY: "Se sair, fechará o lobby atual. Quer proceder?",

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
  LOBBY_ALERT_INVALID_PLAYER_NUMBER: "Número de jogadores inválido! O torneio tem de ter 2, 4, 8 ou 16 jogadores!",

  //Tournament Brackets
  SEMI_FINALS: "Semi-finais",
  FINALS: "Finais",
  TOURNAMENT_BRACKET: "Diagrama do torneio",
  STARTING: "Começando…",
  
  //Game
  ALERT_OTHER_DISCONNECTED_WON_AUTOMATICALLY: "O adversário desconectou-se. Ganhou a partida automaticamente! Será redirecionado para o diagrama do torneio…",

  // User: avatar & alias
  USER_AVATAR_ALT: 'Avatar do utilizador',
  USER_AVATAR_CHANGE: 'Alterar avatar',
  USER_DEFAULT_ALIAS: 'PlayerOne',
  USER_AVATAR_MODAL_TITLE: "Mudar Avatar",
  USER_AVATAR_MODAL_CLOSE: "Close",
  USER_AVATAR_MODAL_DESC: "Upload avatar from user's computer or remove avatar to set it back to the default",
  USER_AVATAR_MODAL_PLACEHOLDER: "Upload image",
  USER_AVATAR_MODAL_REMOVE: "Remove Avatar",
  USER_AVATAR_MODAL_UPLOAD: "Upload",
  USER_AVATAR_MODAL_CHOOSE_FILE: "Choose file",
  USER_AVATAR_MODAL_NO_FILE: "Please select a file to upload",
  USER_AVATAR_MODAL_ERROR: "Failed to upload avatar",
  USER_AVATAR_MODAL_ERROR_TOO_BIG: "Image too big, maximum limit is 5MB",
  USER_AVATAR_MODAL_DELETE_ERROR: "Delete avatar failed",

  USER_ALIAS_EDIT_BUTTON: 'Editar alias',
  USER_ALIAS_MODAL_TITLE: 'Definir alias',
  USER_ALIAS_MODAL_DESC:
    'Este nome é opcional e pode aparecer junto ao teu nome de utilizador. Deixa vazio para remover o alias.',
  USER_ALIAS_MODAL_PLACEHOLDER: 'AliasFixe',
  USER_ALIAS_MODAL_CANCEL: 'Cancelar',
  USER_ALIAS_MODAL_SAVE: 'Guardar',
  USER_ALIAS_MODAL_ERROR: 'Falha ao atualizar alias.',

  // User: password section
  USER_PW_SECTION_TITLE: 'Alterar palavra-passe',
  USER_PASSWORD_CURRENT_PLACEHOLDER: 'Palavra-passe atual',
  USER_PASSWORD_NEW_PLACEHOLDER: 'Nova palavra-passe',
  USER_PASSWORD_NEW_REPEAT_PLACEHOLDER: 'Repetir nova palavra-passe',
  USER_PASSWORD_UPDATE_BUTTON: 'Atualizar palavra-passe',
  USER_PASSWORD_MISMATCH_ERROR: 'As palavras-passe não coincidem',
  USER_PASSWORD_UPDATED_MOCK: 'Palavra-passe atualizada (mock)',

  // User: delete account
  USER_DELETE_SECTION_TITLE: 'Eliminar conta',
  USER_DELETE_WARN_TEXT:
    'Esta ação é permanente. Os teus dados e histórico serão removidos.',
  USER_DELETE_CONFIRM_PLACEHOLDER: 'Escreve DELETE para confirmar',
  USER_DELETE_ACCOUNT: 'Eliminar conta',
  USER_DELETE_CONFIRM_ALERT: 'Escreve DELETE para confirmar',
  USER_DELETE_REQUESTED_MOCK: 'Pedido de eliminação enviado (mock)',

  // User history
  USER_HISTORY_TITLE: 'Histórico completo de partidas e torneios',
  USER_HISTORY_COL_DATE: 'Data',
  USER_HISTORY_COL_TOURNAMENT: 'Torneio',
  USER_HISTORY_COL_OPPONENT: 'Adversário',
  USER_HISTORY_COL_RESULT: 'Resultado',
  USER_HISTORY_LOADING: 'A carregar histórico…',
  USER_HISTORY_EMPTY: 'Ainda não tens partidas.',
  USER_HISTORY_ERROR: 'Falha ao carregar histórico.',

	USER_SETTINGS_TITLE: "Alterar detalhes da conta",
	USER_USERNAME_SECTION_TITLE: "Alterar nome de utilizador",
	USER_USERNAME_UPDATE_BUTTON: "Atualizar nome de utilizador",
	USER_USERNAME_EMPTY_ERROR: "Por favor introduz um nome de utilizador",
	USER_USERNAME_UPDATED: "Nome de utilizador atualizado com sucesso",
	USER_USERNAME_UPDATE_ERROR: "Falha ao atualizar o nome de utilizador",

	USER_PASSWORD_UPDATED: "Palavra-passe atualizada com sucesso",
	USER_PASSWORD_UPDATE_ERROR: "Falha ao atualizar a palavra-passe",

	USER_2FA_REQUIRED: "Autenticação de dois fatores necessária",
	USER_2FA_PASSWORD_ACTION: "Verifica a tua identidade para atualizar a palavra-passe",
	USER_2FA_DISABLE_BUTTON: "Desativar 2FA",
	USER_2FA_ENABLE_BUTTON: "Ativar 2FA",
	USER_2FA_DISABLE_CONFIRM: "Tens a certeza que queres desativar o 2FA?",
	USER_2FA_DISABLE_MODAL_TITLE: "Desativar Autenticação de Dois Fatores",
	USER_2FA_DISABLE_MODAL_DESC: "Introduz o código da tua aplicação autenticadora para confirmar a desativação.",
	USER_2FA_DISABLE_FAILED: "Falha ao desativar o 2FA",
	USER_2FA_DISABLED: "Autenticação de dois fatores desativada",
	USER_2FA_STATUS_ENABLED: "Ativada",
	USER_2FA_STATUS_DISABLED: "Desativada",

	COMMON_CLOSE: "Fechar",

	USER_INFO_SECTION_TITLE: "Detalhes da conta",
	USER_INFO_EMAIL: "Correio eletrónico",
	USER_INFO_ID: "Nome de utilizador",
	USER_INFO_CREATED: "Conta criada" ,
	USER_INFO_2FA: "Autenticação de Dois Fatores",

	MODAL_2FA_SETUP_TITLE: "Protege a tua conta",
	MODAL_2FA_SETUP_DESC: "Ativa a autenticação de dois fatores para maior segurança. Demora apenas um momento.",
	MODAL_2FA_SETUP_ENABLE: "Ativar 2FA",
	MODAL_2FA_SETUP_SKIP: "Agora não",
	MODAL_2FA_SETUP_GENERATING: "A gerar...",
	MODAL_2FA_SETUP_HINT: "Abre a tua aplicação autenticadora e lê o código QR.",
	MODAL_2FA_SETUP_VERIFY_ACTIVATE: "Verificar e ativar",
	MODAL_2FA_SETUP_ENABLE_FAILED: "Falha ao ativar o 2FA",
	MODAL_2FA_NETWORK_ERROR: "Erro de rede",

	MODAL_2FA_TITLE: "Autenticação de Dois Fatores",
	MODAL_2FA_DESCRIPTION: "Introduz o código de 6 dígitos da tua aplicação autenticadora.",
	MODAL_2FA_PLACEHOLDER: "Introduz o código de 6 dígitos",
	MODAL_2FA_VERIFY: "Verificar",
	MODAL_2FA_VERIFYING: "A verificar...",
	MODAL_2FA_CANCEL: "Cancelar",
	MODAL_2FA_INVALID_CODE: "Introduz um código válido de 6 dígitos.",
	MODAL_2FA_GENERIC_ERROR: "Código inválido",

  // Friends
  FRIENDS_TITLE: 'Amigos',
  FRIENDS_SEARCH_PLACEHOLDER: 'Procurar username…',
  FRIENDS_SEARCH_TAB: 'Procurar',
  FRIENDS_SECTION_REQUESTS: 'Pedidos',
  FRIENDS_ONLINE_LABEL: 'Online',
  FRIENDS_OFFLINE_LABEL: 'Offline',
  FRIENDS_RECEIVED_TITLE: 'Pedidos recebidos',
  FRIENDS_SENT_TITLE: 'Pedidos enviados',
  FRIENDS_LOADING: 'A carregar…',
  FRIENDS_ERROR_REQUESTS: 'Erro a carregar pedidos',
  FRIENDS_ERROR_FRIENDS: 'Error a carregar amigos',
  FRIENDS_EMPTY_RECEIVED: 'Nenhum pedido recebido',
  FRIENDS_EMPTY_SENT: 'Nenhum pedido enviado',
  FRIENDS_EMPTY_FRIENDS: 'Nenhum amigo',
  FRIENDS_ACCEPT: 'Aceitar pedido',
  FRIENDS_DECLINE: 'Recusar pedido',
  FRIENDS_CANCEL: 'Cancelar pedido',
  FRIENDS_REMOVE: 'Remover amigo',
  FRIENDS_SEARCHING: 'A procurar…',
  FRIENDS_SEARCH_ERROR: 'Erro a procurar',
  FRIENDS_SEARCH_EMPTY: 'Nenhum user encontrado',
  FRIENDS_SEND_REQUEST: 'Enviar pedido de amizade',
  FRIENDS_ALREADY_FRIENDS: 'Já são amigos',
  FRIENDS_PENDING_REQUEST: 'Pedido de amizade pendente',
  FRIENDS_SEND_FAILED: 'Erro ao enviar pedido',
  FRIENDS_REQUEST_SENT: 'Enviado',

  LANGUAGE_LABEL: 'Idioma',
  LANGUAGE_EN: 'English',
  LANGUAGE_PT: 'Português',
  LANGUAGE_FA: 'فارسی',
};
