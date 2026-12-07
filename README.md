# Portfólio — Leandro Henrique Fernandes

Publicado em https://lhfernandes.github.io/portfolio/

Site estático em PT-BR (raiz) e inglês (`/en/`), com tema claro/escuro e mapa 3D da stack (Three.js, carregado sob demanda).

## Rodar localmente

```bash
npm ci
npm run serve        # http://localhost:8080
```

## Validação

| Comando | O que confere |
| --- | --- |
| `npm test` | páginas, idioma, links e arquivos locais, JSON-LD, manifest/ícones, dados do mapa 3D (`assets/data.js`: ids, camadas, ligações), sintaxe dos scripts e ausência de e-mail/telefone |
| `npm run test:e2e` | Chrome headless em PT/EN × claro/escuro: acessibilidade (axe), erros de console, arquivos quebrados, início do 3D e rolagem horizontal no celular (390px) |

Para o teste de navegador, informe o Chrome com `CHROME_PATH` se ele não estiver no caminho padrão.

## Proteção da `main`

Nenhuma alteração entra na `main` sem passar pela pipeline:

- **CI** (`.github/workflows/ci.yml`): roda em todo pull request e push na `main`. O job se chama `test-and-build`.
- **Ruleset** (`.github/rulesets/main-protection.json`): bloqueia push direto, force push e exclusão da `main`; exige pull request com o check `test-and-build` verde e branch atualizada; conversas resolvidas; merge só por squash (histórico linear).
- **CODEOWNERS** e **Dependabot** (npm e GitHub Actions, semanal).

Aplicar o ruleset (uma vez, depois do primeiro push):

```bash
gh api -X POST repos/lhfernandes/portfolio/rulesets --input .github/rulesets/main-protection.json
```

Fluxo de trabalho a partir daí:

```bash
git switch -c minha-alteracao
# edita, depois:
npm test && npm run test:e2e
git commit -am "descrição" && git push -u origin minha-alteracao
# abre o PR no GitHub; o merge libera quando test-and-build passar
```
