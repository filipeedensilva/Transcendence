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

  // + translated dashboard / lobby / user keys…
  LANGUAGE_LABEL: 'Language',
  LANGUAGE_EN: 'English',
  LANGUAGE_PT: 'Portuguese',
};
