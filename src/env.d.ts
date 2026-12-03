interface ImportMetaEnv {
  /** Clé d'accès Web3Forms (publique par conception). Absente : formulaire de contact masqué en production. */
  readonly PUBLIC_WEB3FORMS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
