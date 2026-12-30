# GameHub

Aplicação móvel desenvolvida em **React Native** para gestão e consulta de um catálogo de videojogos, com perfis diferenciados (**Cliente** e **Gestor**), integração com APIs externas e persistência de dados na cloud.

## Funcionalidades

* **Autenticação por perfis (`WelcomeScreen`):**
    * **Cliente:** Consulta o catálogo, filtra/ordena jogos e realiza compras (com redução automática de stock e pop-up de confirmação).
    * **Gestor (protegido por PIN):** Adiciona, edita e elimina jogos no catálogo, com validação de preço promocional (`promo_price < price`), pré-visualização da capa e proteção contra duplo clique ao guardar.
* **Catálogo com filtros e ordenação (`StoreScreen`):**
    * Pesquisa rápida local, filtros (`Todos` e `Promoções`) e ordenação (`A–Z`, `Preço ↑`, `Preço ↓`).
    * Cartões com badges visuais (`PROMO` e `ESGOTADO`), preço antigo riscado e indicador de stock por cores no ecrã de detalhes.
* **Pesquisa externa na RAWG (`SearchScreen`):**
    * Pesquisa de jogos em tempo real através da API da **RAWG** (com *fallback* automático para dados locais em caso de falha de rede).
    * Botão **`+ Adicionar à Loja`** para o Gestor importar resultados diretamente para o formulário de criação.
    * Botão **`✕`** para limpeza rápida do campo de pesquisa.
* **Leitor de Códigos de Barras (`BarcodeScannerModal`):**
    * Integração nativa com `react-native-vision-camera` para ler códigos de barras, consultar a API `upcitemdb` e pesquisar o jogo automaticamente na RAWG.

## Arquitetura (Flux)

O projeto segue o padrão **Flux**, centralizando todo o estado global e a navegação sem recorrer a bibliotecas externas de routing:

* **`context/AppProvider.js`:** Store global com `Context API` + `useReducer`, suportando *thunks* (ações assíncronas).
* **`context/Reducer.js`:** Gestão imutável do estado e **navegação em pilha (`stack`)** (`SET_PROFILE`, `NAVIGATE`, `GO_BACK`, `LOGOUT`).
* **`context/Actions.js`:** Criadores de ações síncronas e assíncronas (CRUD, pesquisa RAWG, navegação e *toasts* de feedback).
* **`screens/Screen.js`:** Renderiza o ecrã no topo da `stack` e interceta o botão físico *Voltar* do Android (`BackHandler`).
* **`services/restdbApi.js`:** Comunicação CRUD com o **RestDB** com fila de pedidos (`enqueue`) para evitar erros de limite de requisições (`HTTP 429`).

## Estrutura de Pastas

```text
GameHub/
├── components/     # GameCard, AppButton, BarcodeScannerModal, theme
├── context/        # AppProvider, Reducer, Actions, hooks
├── screens/        # Welcome, Store, Detail, Edit, Search, Screen
├── services/       # restdbApi, rawgApi, mockData
├── config.example.js
└── App.js